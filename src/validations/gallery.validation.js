import Joi from 'joi';

const GALLERY_STATUSES = ['active', 'inactive'];

export const optionalGalleryIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addImageSchema = Joi.object({
  imagename: Joi.string().trim().min(2).max(200).required(),
  status: Joi.string()
    .valid(...GALLERY_STATUSES)
    .optional(),
});

export const editImageSchema = Joi.object({
  imageId: Joi.number().integer().positive().optional(),
  imagename: Joi.string().trim().min(2).max(200).optional(),
  status: Joi.string()
    .valid(...GALLERY_STATUSES)
    .optional(),
});

export const imageIdBodySchema = Joi.object({
  imageId: Joi.number().integer().positive().optional(),
});

export const updateImageStatusSchema = Joi.object({
  imageId: Joi.number().integer().positive().optional(),
  status: Joi.string()
    .valid(...GALLERY_STATUSES)
    .required(),
});

export const getAllImagesSchema = Joi.object({
  status: Joi.string()
    .valid(...GALLERY_STATUSES)
    .optional()
    .allow('', null),
  userId: Joi.number().integer().positive().optional().allow('', null),
  userid: Joi.number().integer().positive().optional().allow('', null),
});
