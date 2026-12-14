import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import { compressImageBuffer } from '../utils/imageCompressor.js';

const UPLOAD_DIR = path.resolve('uploads', 'products');
const GALLERY_UPLOAD_DIR = path.resolve('uploads', 'gallery');
const CATEGORY_UPLOAD_DIR = path.resolve('uploads', 'categories');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB per file
const MAX_TOTAL_SIZE = 30 * 1024 * 1024; // 30 MB total request
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const splitBuffer = (buffer, delimiter) => {
  const parts = [];
  let start = 0;
  let index = buffer.indexOf(delimiter, start);

  while (index !== -1) {
    parts.push(buffer.subarray(start, index));
    start = index + delimiter.length;
    index = buffer.indexOf(delimiter, start);
  }

  parts.push(buffer.subarray(start));
  return parts;
};

const parseMultipartBody = (bodyBuffer, boundary) => {
  const delimiter = Buffer.from(`--${boundary}`);
  const rawParts = splitBuffer(bodyBuffer, delimiter);
  const fields = {};
  const files = [];
  const headerSep = Buffer.from('\r\n\r\n');

  for (const rawPart of rawParts) {
    if (rawPart.length === 0) continue;
    // Skip closing boundary "--"
    if (rawPart.subarray(0, 2).equals(Buffer.from('--'))) continue;

    // Trim leading \r\n and trailing \r\n
    let part = rawPart;
    if (part.subarray(0, 2).equals(Buffer.from('\r\n'))) {
      part = part.subarray(2);
    }
    if (part.length >= 2 && part.subarray(part.length - 2).equals(Buffer.from('\r\n'))) {
      part = part.subarray(0, part.length - 2);
    }

    const sepIndex = part.indexOf(headerSep);
    if (sepIndex === -1) continue;

    const headerText = part.subarray(0, sepIndex).toString('utf8');
    const content = part.subarray(sepIndex + headerSep.length);

    const nameMatch = headerText.match(/name="([^"]+)"/i);
    if (!nameMatch) continue;
    const fieldName = nameMatch[1];

    const filenameMatch = headerText.match(/filename="([^"]*)"/i);
    if (filenameMatch) {
      const originalName = path.basename(filenameMatch[1]);
      if (!originalName) continue;

      const typeMatch = headerText.match(/Content-Type:\s*([^\r\n;]+)/i);
      const mimetype = typeMatch ? typeMatch[1].trim().toLowerCase() : 'application/octet-stream';

      files.push({
        fieldName,
        originalName,
        mimetype,
        size: content.length,
        buffer: content,
      });
    } else {
      fields[fieldName] = content.toString('utf8');
    }
  }

  return { fields, files };
};

export const uploadProductMedia = ({ multiple = false, maxCount = 10 } = {}) => {
  return (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);

    if (!contentType.toLowerCase().includes('multipart/form-data') || !boundaryMatch) {
      return next(
        new ApiError(HTTP_STATUS.BAD_REQUEST, 'Content-Type must be multipart/form-data')
      );
    }

    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_TOTAL_SIZE) {
        aborted = true;
        next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Upload payload exceeds maximum size'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', (err) => {
      if (!aborted) {
        aborted = true;
        next(err);
      }
    });

    req.on('end', () => {
      if (aborted) return;

      try {
        const bodyBuffer = Buffer.concat(chunks);
        const { fields, files } = parseMultipartBody(bodyBuffer, boundary);

        req.body = { ...req.body, ...fields };

        if (files.length === 0) {
          return next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'At least one image file is required'));
        }

        if (!multiple && files.length > 1) {
          return next(
            new ApiError(HTTP_STATUS.BAD_REQUEST, 'Only one thumbnail image is allowed')
          );
        }

        if (multiple && files.length > maxCount) {
          return next(
            new ApiError(HTTP_STATUS.BAD_REQUEST, `Maximum ${maxCount} images are allowed`)
          );
        }

        fs.mkdirSync(UPLOAD_DIR, { recursive: true });

        const savedFiles = files.map((file) => {
          if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
            throw new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              `Invalid image type (${file.mimetype}). Allowed: jpeg, jpg, png, webp, gif`
            );
          }

          if (file.size > MAX_FILE_SIZE) {
            throw new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              `File "${file.originalName}" exceeds 5MB limit`
            );
          }

          const ext = path.extname(file.originalName).toLowerCase() || '.jpg';
          const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
          const filePath = path.join(UPLOAD_DIR, filename);

          fs.writeFileSync(filePath, file.buffer);

          return {
            fieldName: file.fieldName,
            originalName: file.originalName,
            filename,
            mimetype: file.mimetype,
            size: file.size,
            url: `/uploads/products/${filename}`,
          };
        });

        if (multiple) {
          req.files = savedFiles;
        } else {
          req.file = savedFiles[0];
        }

        return next();
      } catch (error) {
        return next(error);
      }
    });
  };
};

export const uploadCategoryImage = () => {
  return (req, res, next) => {
    const contentType = req.headers['content-type'] || '';

    if (!contentType.toLowerCase().includes('multipart/form-data')) {
      return next();
    }

    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    if (!boundaryMatch) {
      return next(
        new ApiError(HTTP_STATUS.BAD_REQUEST, 'Invalid multipart/form-data boundary')
      );
    }

    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_TOTAL_SIZE) {
        aborted = true;
        next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Upload payload exceeds maximum size'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', (err) => {
      if (!aborted) {
        aborted = true;
        next(err);
      }
    });

    req.on('end', async () => {
      if (aborted) return;

      try {
        const bodyBuffer = Buffer.concat(chunks);
        const { fields, files } = parseMultipartBody(bodyBuffer, boundary);

        req.body = { ...req.body, ...fields };

        if (files.length === 0) {
          return next();
        }

        if (files.length > 1) {
          return next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Only one category image is allowed'));
        }

        const file = files[0];
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
          return next(
            new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              `Invalid image type (${file.mimetype}). Allowed: jpeg, jpg, png, webp, gif`
            )
          );
        }

        if (file.size > MAX_FILE_SIZE) {
          return next(
            new ApiError(HTTP_STATUS.BAD_REQUEST, `File "${file.originalName}" exceeds 5MB limit`)
          );
        }

        const originalExt = path.extname(file.originalName).toLowerCase() || '.jpg';
        const compressed = await compressImageBuffer(file.buffer, file.mimetype, originalExt);

        fs.mkdirSync(CATEGORY_UPLOAD_DIR, { recursive: true });
        const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${compressed.ext}`;
        const filePath = path.join(CATEGORY_UPLOAD_DIR, filename);

        fs.writeFileSync(filePath, compressed.buffer);

        req.file = {
          fieldName: file.fieldName,
          originalName: file.originalName,
          filename,
          mimetype: compressed.mimetype,
          size: compressed.buffer.length,
          url: `/uploads/categories/${filename}`,
        };

        return next();
      } catch (error) {
        return next(error);
      }
    });
  };
};

export const uploadGalleryImage = ({ required = true } = {}) => {
  return (req, res, next) => {
    const contentType = req.headers['content-type'] || '';

    // Allow JSON body when image upload is optional (e.g. EditImage without new file)
    if (!required && contentType.toLowerCase().includes('application/json')) {
      return next();
    }

    const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
    if (!contentType.toLowerCase().includes('multipart/form-data') || !boundaryMatch) {
      return next(
        new ApiError(HTTP_STATUS.BAD_REQUEST, 'Content-Type must be multipart/form-data')
      );
    }

    const boundary = boundaryMatch[1] || boundaryMatch[2];
    const chunks = [];
    let totalBytes = 0;
    let aborted = false;

    req.on('data', (chunk) => {
      if (aborted) return;
      totalBytes += chunk.length;
      if (totalBytes > MAX_TOTAL_SIZE) {
        aborted = true;
        next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Upload payload exceeds maximum size'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('error', (err) => {
      if (!aborted) {
        aborted = true;
        next(err);
      }
    });

    req.on('end', async () => {
      if (aborted) return;

      try {
        const bodyBuffer = Buffer.concat(chunks);
        const { fields, files } = parseMultipartBody(bodyBuffer, boundary);

        req.body = { ...req.body, ...fields };

        if (files.length === 0) {
          if (required) {
            return next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Image file is required'));
          }
          return next();
        }

        if (files.length > 1) {
          return next(new ApiError(HTTP_STATUS.BAD_REQUEST, 'Only one image file is allowed'));
        }

        const file = files[0];
        if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
          return next(
            new ApiError(
              HTTP_STATUS.BAD_REQUEST,
              `Invalid image type (${file.mimetype}). Allowed: jpeg, jpg, png, webp, gif`
            )
          );
        }

        if (file.size > MAX_FILE_SIZE) {
          return next(
            new ApiError(HTTP_STATUS.BAD_REQUEST, `File "${file.originalName}" exceeds 5MB limit`)
          );
        }

        const originalExt = path.extname(file.originalName).toLowerCase() || '.jpg';
        const compressed = await compressImageBuffer(file.buffer, file.mimetype, originalExt);

        fs.mkdirSync(GALLERY_UPLOAD_DIR, { recursive: true });
        const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${compressed.ext}`;
        const filePath = path.join(GALLERY_UPLOAD_DIR, filename);

        fs.writeFileSync(filePath, compressed.buffer);

        req.file = {
          fieldName: file.fieldName,
          originalName: file.originalName,
          filename,
          mimetype: compressed.mimetype,
          originalSize: file.size,
          size: compressed.buffer.length,
          url: `/uploads/gallery/${filename}`,
        };

        return next();
      } catch (error) {
        return next(error);
      }
    });
  };
};
