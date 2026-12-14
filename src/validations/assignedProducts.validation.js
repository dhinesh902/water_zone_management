import Joi from 'joi';

export const optionalAssigningIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addAssignedProductsSchema = Joi.object({
  userId: Joi.number().integer().positive().required(),
  productIds: Joi.array().items(Joi.number().integer().positive()).min(1).required(),
});

export const editAssignedProductsSchema = Joi.object({
  assignId: Joi.number().integer().positive().optional(),
  userId: Joi.number().integer().positive().optional(),
  productIds: Joi.array().items(Joi.number().integer().positive()).min(1).optional(),
});

export const assigningIdBodySchema = Joi.object({
  assignId: Joi.number().integer().positive().optional(),
});

export const getAllAssigningsSchema = Joi.object({
  userId: Joi.number().integer().positive().optional().allow('', null),
  userType: Joi.string().valid('dealer', 'franchise').optional().allow('', null),
});
