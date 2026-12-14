import Joi from 'joi';

const purchaseProductItemSchema = Joi.object({
  productName: Joi.string().trim().required(),
  variantName: Joi.string().trim().optional().allow('', null),
  quantity: Joi.number().min(0).required(),
  unitPrice: Joi.number().min(0).required(),
  taxAmount: Joi.number().min(0).optional(),
  totalAmount: Joi.number().min(0).required(),
});

export const optionalPurchaseIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addPurchaseSchema = Joi.object({
  purchase: Joi.string().trim().max(150).optional().allow('', null),
  supplierName: Joi.string().trim().min(2).max(150).required(),
  supplierContact: Joi.string().trim().max(50).optional().allow('', null),
  purchaseDate: Joi.date().iso().required(),
  products: Joi.array().items(purchaseProductItemSchema).min(1).required(),
  totalQuantity: Joi.number().min(0).optional(),
  subtotal: Joi.number().min(0).optional(),
  notes: Joi.string().trim().optional().allow('', null),
});

export const editPurchaseSchema = Joi.object({
  purchaseId: Joi.number().integer().positive().optional(),
  purchase: Joi.string().trim().max(150).optional().allow('', null),
  supplierName: Joi.string().trim().min(2).max(150).optional(),
  supplierContact: Joi.string().trim().max(50).optional().allow('', null),
  purchaseDate: Joi.date().iso().optional(),
  products: Joi.array().items(purchaseProductItemSchema).min(1).optional(),
  totalQuantity: Joi.number().min(0).optional(),
  subtotal: Joi.number().min(0).optional(),
  notes: Joi.string().trim().optional().allow('', null),
});

export const purchaseIdBodySchema = Joi.object({
  purchaseId: Joi.number().integer().positive().optional(),
});

export const getAllPurchasesSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
});
