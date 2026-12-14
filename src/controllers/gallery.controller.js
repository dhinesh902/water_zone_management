import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as galleryService from '../services/gallery.service.js';

const requireAdmin = (req) => {
  if (req.user?.userType !== 'admin') {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied: admin only');
  }
  return req.user;
};

const resolveImageId = (req) => {
  const imageId = req.params?.id || req.body?.imageId;
  if (!imageId) {
    throw new ApiError(HTTP_STATUS.BAD_REQUEST, 'imageId is required');
  }
  return imageId;
};

export const AddImage = asyncHandler(async (req, res) => {
  const imageRecord = await galleryService.addImage(
    {
      ...req.body,
      image: req.file.url,
    },
    req.user.userId
  );
  return res
    .status(HTTP_STATUS.CREATED)
    .json(new ApiResponse(HTTP_STATUS.CREATED, null, 'Gallery image added successfully'));
});

export const EditImage = asyncHandler(async (req, res) => {
  const imageId = resolveImageId(req);
  const { imageId: _ignored, ...payload } = req.body;
  if (req.file?.url) {
    payload.image = req.file.url;
  }

  const imageRecord = await galleryService.editImage(imageId, payload, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Gallery image updated successfully'));
});

export const DeleteImage = asyncHandler(async (req, res) => {
  const imageId = resolveImageId(req);
  await galleryService.deleteImage(imageId, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, null, 'Gallery image deleted successfully'));
});

export const GetAllImages = asyncHandler(async (req, res) => {
  const images = await galleryService.getAllImages(req.body, req.user);
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, images, 'Gallery images fetched successfully'));
});

export const UpdateImageStatus = asyncHandler(async (req, res) => {
  requireAdmin(req);
  const imageId = resolveImageId(req);
  const imageRecord = await galleryService.updateImageStatus(imageId, req.body.status);
  return res
    .status(HTTP_STATUS.OK)
    .json(
      new ApiResponse(HTTP_STATUS.OK, imageRecord, 'Gallery image status updated successfully')
    );
});

export const GetActiveImages = asyncHandler(async (req, res) => {
  const images = await galleryService.getActiveImages();
  return res
    .status(HTTP_STATUS.OK)
    .json(new ApiResponse(HTTP_STATUS.OK, images, 'Active gallery images fetched successfully'));
});
