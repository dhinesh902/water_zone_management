import Joi from 'joi';

const PAYMENT_STATUSES = ['unpaid', 'partially_paid', 'paid', 'overdue'];
const PAYMENT_METHODS = ['cash', 'upi', 'bank_transfer', 'card', 'cheque'];

const saleProductItemSchema = Joi.object({
  productId: Joi.number().integer().positive().required(),
  variantId: Joi.alternatives()
    .try(Joi.number().integer().positive(), Joi.string().trim())
    .optional()
    .allow('', null),
  productName: Joi.string().trim().required(),
  variantName: Joi.string().trim().optional().allow('', null),
  quantity: Joi.number().min(0).required(),
  unitPrice: Joi.number().min(0).required(),
  totalAmount: Joi.number().min(0).required(),
});

export const optionalSaleIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const createFranchiseSaleSchema = Joi.object({
  franchiseId: Joi.number().integer().positive().required(),
  purchaseDate: Joi.date().iso().required(),
  products: Joi.array().items(saleProductItemSchema).min(1).required(),
  subtotal: Joi.number().min(0).required(),
  discountAmount: Joi.number().min(0).optional(),
  taxAmount: Joi.number().min(0).optional(),
  totalAmount: Joi.number().min(0).required(),
  paidAmount: Joi.number().min(0).optional(),
  pendingAmount: Joi.number().min(0).optional(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .required(),
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .optional()
    .allow('', null),
  paymentDate: Joi.date().iso().optional().allow('', null),
  remarks: Joi.string().trim().optional().allow('', null),
});

export const updateFranchiseSaleSchema = Joi.object({
  saleId: Joi.number().integer().positive().optional(),
  franchiseId: Joi.number().integer().positive().optional(),
  purchaseDate: Joi.date().iso().optional(),
  products: Joi.array().items(saleProductItemSchema).min(1).optional(),
  subtotal: Joi.number().min(0).optional(),
  discountAmount: Joi.number().min(0).optional(),
  taxAmount: Joi.number().min(0).optional(),
  totalAmount: Joi.number().min(0).optional(),
  paidAmount: Joi.number().min(0).optional(),
  pendingAmount: Joi.number().min(0).optional(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional(),
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .optional()
    .allow('', null),
  paymentDate: Joi.date().iso().optional().allow('', null),
  remarks: Joi.string().trim().optional().allow('', null),
});

export const saleIdBodySchema = Joi.object({
  saleId: Joi.number().integer().positive().optional(),
});

export const getAllFranchisePurchasesSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
  franchiseId: Joi.number().integer().positive().optional().allow('', null),
  franchiseid: Joi.number().integer().positive().optional().allow('', null),
});
