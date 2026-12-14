import Joi from 'joi';

export const optionalCategoryIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const createCategorySchema = Joi.object({
  categoryName: Joi.string().trim().min(2).max(150).required(),
  categoryImage: Joi.string().trim().max(500).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
});

export const updateCategorySchema = Joi.object({
  categoryId: Joi.number().integer().positive().optional(),
  categoryName: Joi.string().trim().min(2).max(150).optional(),
  categoryImage: Joi.string().trim().max(500).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
});

export const categoryIdBodySchema = Joi.object({
  categoryId: Joi.number().integer().positive().optional(),
});

export const getAllCategoriesSchema = Joi.object({
  search: Joi.string().trim().optional().allow('', null),
});
