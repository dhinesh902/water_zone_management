import Joi from 'joi';

export const optionalProductIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

const specificationsSchema = Joi.object({
  tdsMin: Joi.number().optional(),
  tdsMax: Joi.number().optional(),
  tankCapacityMin: Joi.number().optional(),
  tankCapacityMax: Joi.number().optional(),
  circulationSystem: Joi.boolean().optional(),
  pumpIncluded: Joi.boolean().optional(),
  timerIncluded: Joi.boolean().optional(),
  pretreatmentIncluded: Joi.boolean().optional(),
});

const warrantySchema = Joi.object({
  imploderWarranty: Joi.number().required(),
  controlPanelWarranty: Joi.number().required(),
  warrantyUnit: Joi.string().trim().required(),
});

const variantSchema = Joi.object({
  variantName: Joi.string().trim().required(),
  modelNumber: Joi.string().trim().optional().allow('', null),
  equivalentDiameter: Joi.string().trim().optional().allow('', null),
  tdsMax: Joi.number().optional(),
  tankCapacity: Joi.number().optional(),
  price: Joi.number().required(),
  taxIncluded: Joi.boolean().required(),
  status: Joi.string().valid('active', 'inactive').required(),
});

export const addProductSchema = Joi.object({
  productName: Joi.string().trim().min(2).max(200).required(),
  productCode: Joi.string().trim().min(1).max(100).required(),
  brand: Joi.string().trim().min(1).max(150).required(),
  categoryId: Joi.number().integer().positive().optional(),
  categoryName: Joi.string().trim().min(1).max(150).optional(),
  category: Joi.string().trim().min(1).max(150).optional(),
  description: Joi.string().trim().required(),
  shortDescription: Joi.string().trim().optional().allow('', null),
  thumbnailImage: Joi.string().trim().max(500).optional().allow('', null),
  productImages: Joi.array().items(Joi.string().trim()).optional(),
  basePrice: Joi.number().optional().allow(null),
  taxIncluded: Joi.boolean().required(),
  installationType: Joi.string().trim().max(150).required(),
  specifications: specificationsSchema.required(),
  warranty: warrantySchema.required(),
  features: Joi.array().items(Joi.string().trim()).optional(),
  variants: Joi.array().items(variantSchema).min(1).required(),
  status: Joi.string().valid('active', 'inactive').required(),
});

export const editProductSchema = Joi.object({
  productId: Joi.number().integer().positive().optional(),
  productName: Joi.string().trim().min(2).max(200).optional(),
  productCode: Joi.string().trim().min(1).max(100).optional(),
  brand: Joi.string().trim().min(1).max(150).optional(),
  categoryId: Joi.number().integer().positive().optional(),
  categoryName: Joi.string().trim().min(1).max(150).optional(),
  category: Joi.string().trim().min(1).max(150).optional(),
  description: Joi.string().trim().optional(),
  shortDescription: Joi.string().trim().optional().allow('', null),
  thumbnailImage: Joi.string().trim().max(500).optional().allow('', null),
  productImages: Joi.array().items(Joi.string().trim()).optional(),
  basePrice: Joi.number().optional().allow(null),
  taxIncluded: Joi.boolean().optional(),
  installationType: Joi.string().trim().max(150).optional(),
  specifications: specificationsSchema.optional(),
  warranty: warrantySchema.optional(),
  features: Joi.array().items(Joi.string().trim()).optional(),
  variants: Joi.array().items(variantSchema).min(1).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

export const productIdBodySchema = Joi.object({
  productId: Joi.number().integer().positive().optional(),
});

export const getAllProductsSchema = Joi.object({
  status: Joi.string().valid('active', 'inactive').optional().allow('', null),
  categoryId: Joi.number().integer().positive().optional().allow('', null),
  categoryName: Joi.string().trim().optional().allow('', null),
  category: Joi.string().trim().optional().allow('', null),
  brand: Joi.string().trim().optional().allow('', null),
  search: Joi.string().trim().optional().allow('', null),
});
