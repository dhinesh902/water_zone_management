import Joi from 'joi';

const INVOICE_TYPES = ['product', 'service', 'installation', 'general'];
const PAYMENT_STATUSES = ['unpaid', 'partially_paid', 'paid', 'overdue'];
const PAYMENT_METHODS = ['cash', 'upi', 'bank_transfer', 'card', 'cheque'];

const invoiceItemSchema = Joi.object({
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

export const optionalInvoiceIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addInvoiceSchema = Joi.object({
  customerId: Joi.number().integer().positive().required(),
  customerName: Joi.string().trim().min(2).max(150).required(),
  invoiceDate: Joi.date().iso().required(),
  invoiceType: Joi.string()
    .valid(...INVOICE_TYPES)
    .required(),
  items: Joi.array().items(invoiceItemSchema).min(1).required(),
  subTotal: Joi.number().min(0).required(),
  taxPercentage: Joi.number().min(0).optional(),
  taxAmount: Joi.number().min(0).optional(),
  discountType: Joi.string().valid('fixed', 'percentage').optional(),
  discountValue: Joi.number().min(0).optional(),
  discountAmount: Joi.number().min(0).optional(),
  groupPurchaseId: Joi.number().integer().positive().optional().allow(null),
  totalAmount: Joi.number().min(0).required(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional(),
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .optional()
    .allow('', null),
  notes: Joi.string().trim().optional().allow('', null),
});

export const editInvoiceSchema = Joi.object({
  invoiceId: Joi.number().integer().positive().optional(),
  customerId: Joi.number().integer().positive().optional(),
  customerName: Joi.string().trim().min(2).max(150).optional(),
  invoiceDate: Joi.date().iso().optional(),
  invoiceType: Joi.string()
    .valid(...INVOICE_TYPES)
    .optional(),
  items: Joi.array().items(invoiceItemSchema).min(1).optional(),
  subTotal: Joi.number().min(0).optional(),
  taxPercentage: Joi.number().min(0).optional(),
  taxAmount: Joi.number().min(0).optional(),
  discountType: Joi.string().valid('fixed', 'percentage').optional(),
  discountValue: Joi.number().min(0).optional(),
  discountAmount: Joi.number().min(0).optional(),
  groupPurchaseId: Joi.number().integer().positive().optional().allow(null),
  totalAmount: Joi.number().min(0).optional(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional(),
  paymentMethod: Joi.string()
    .valid(...PAYMENT_METHODS)
    .optional()
    .allow('', null),
  notes: Joi.string().trim().optional().allow('', null),
});

export const invoiceIdBodySchema = Joi.object({
  invoiceId: Joi.number().integer().positive().optional(),
});

export const getAllInvoicesSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional()
    .allow('', null),
});

export const searchInvoiceSchema = Joi.object({
  invoiceId: Joi.alternatives()
    .try(Joi.number().integer().positive(), Joi.string().trim().pattern(/^\d+$/))
    .optional()
    .allow('', null),
  search: Joi.alternatives()
    .try(Joi.number().integer().positive(), Joi.string().trim().pattern(/^\d+$/))
    .optional()
    .allow('', null),
});
