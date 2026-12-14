import Joi from 'joi';

const GROUP_PURCHASE_STATUSES = ['draft', 'confirmed', 'completed', 'cancelled'];
const DISCOUNT_TYPES = ['fixed', 'percentage'];
const INVOICE_TYPES = ['product', 'service', 'installation', 'general'];
const PAYMENT_STATUSES = ['unpaid', 'partially_paid', 'paid', 'overdue'];
const PAYMENT_METHODS = ['cash', 'upi', 'bank_transfer', 'card', 'cheque'];

const memberProductItemSchema = Joi.object({
  productId: Joi.number().integer().positive().optional().allow(null),
  itemName: Joi.string().trim().optional(),
  name: Joi.string().trim().optional(),
  description: Joi.string().trim().optional().allow('', null),
  quantity: Joi.number().min(0).optional(),
  unitPrice: Joi.number().min(0).optional(),
  price: Joi.number().min(0).optional(),
  total: Joi.number().min(0).optional(),
  amount: Joi.number().min(0).optional(),
}).unknown(true);

const productListEntrySchema = Joi.object({
  customerId: Joi.number().integer().positive().required(),
  items: Joi.array().items(memberProductItemSchema).min(1).required(),
  discountType: Joi.string()
    .valid(...DISCOUNT_TYPES)
    .optional(),
  discountValue: Joi.number().min(0).optional(),
  taxPercentage: Joi.number().min(0).optional(),
  invoiceType: Joi.string()
    .valid(...INVOICE_TYPES)
    .optional(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional(),
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .optional()
    .allow('', null),
  notes: Joi.string().trim().optional().allow('', null),
});

export const optionalGroupPurchaseIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addGroupPurchaseSchema = Joi.object({
  groupName: Joi.string().trim().min(2).max(200).required(),
  groupDate: Joi.date().iso().required(),
  productList: Joi.array().items(productListEntrySchema).min(1).required(),
  remarks: Joi.string().trim().optional().allow('', null),
  status: Joi.string()
    .valid(...GROUP_PURCHASE_STATUSES)
    .optional(),
});

export const editGroupPurchaseSchema = Joi.object({
  groupPurchaseId: Joi.number().integer().positive().optional(),
  groupName: Joi.string().trim().min(2).max(200).optional(),
  groupDate: Joi.date().iso().optional(),
  productList: Joi.array().items(productListEntrySchema).min(1).optional(),
  remarks: Joi.string().trim().optional().allow('', null),
  status: Joi.string()
    .valid(...GROUP_PURCHASE_STATUSES)
    .optional(),
});

export const groupPurchaseIdBodySchema = Joi.object({
  groupPurchaseId: Joi.number().integer().positive().optional(),
});

export const getAllGroupPurchasesSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
  status: Joi.string()
    .valid(...GROUP_PURCHASE_STATUSES)
    .optional()
    .allow('', null),
});
