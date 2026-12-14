import fs from 'node:fs';
import path from 'node:path';
import db from '../database/index.js';
import HTTP_STATUS from '../constants/httpStatus.js';
import ApiError from '../utils/ApiError.js';

const { GalleryModel } = db.models;

const buildOwnershipFilter = (authUser) => {
  if (authUser?.userType === 'dealer') {
    return { userId: authUser.userId };
  }
  return {};
};

const removeImageFileSafely = (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith('/uploads/gallery/')) return;
  const filename = path.basename(imageUrl);
  const filePath = path.resolve('uploads', 'gallery', filename);
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
};

const findGalleryImageById = async (id, authUser) => {
  const imageRecord = await GalleryModel.findOne({
    where: {
      id,
      ...buildOwnershipFilter(authUser),
    },
  });

  if (!imageRecord) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Gallery image not found');
  }

  return imageRecord;
};

export const addImage = async ({ imagename, status, image }, userId) => {
  return GalleryModel.create({
    imagename,
    image,
    status: status || 'active',
    userId,
  });
};

export const editImage = async (id, payload, authUser) => {
  const imageRecord = await findGalleryImageById(id, authUser);

  if (payload.image && imageRecord.image && payload.image !== imageRecord.image) {
    removeImageFileSafely(imageRecord.image);
  }

  await imageRecord.update(payload);
  return imageRecord;
};

export const deleteImage = async (id, authUser) => {
  const imageRecord = await findGalleryImageById(id, authUser);
  removeImageFileSafely(imageRecord.image);
  await imageRecord.destroy();
  return null;
};

export const getAllImages = async ({ status, userId, userid } = {}, authUser) => {
  const where = {
    ...buildOwnershipFilter(authUser),
  };

  if (authUser?.userType === 'admin' && (userId || userid)) {
    where.userId = Number(userId || userid);
  }

  if (status) {
    where.status = status;
  }

  return GalleryModel.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
};

export const updateImageStatus = async (id, status) => {
  const imageRecord = await GalleryModel.findByPk(id);
  if (!imageRecord) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Gallery image not found');
  }

  await imageRecord.update({ status });
  return imageRecord;
};

export const getActiveImages = async () => {
  return GalleryModel.findAll({
    where: { status: 'active' },
    order: [['createdAt', 'DESC']],
  });
};
