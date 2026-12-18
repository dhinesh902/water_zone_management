import Joi from 'joi';

const RENEWAL_STATUSES = ['active', 'pending', 'overdue', 'renewed', 'cancelled'];
const PAYMENT_STATUSES = ['paid', 'unpaid', 'partial'];

export const optionalAMCIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addAMCSchema = Joi.object({
  customerId: Joi.number().integer().positive().required(),
  customerName: Joi.string().trim().min(2).max(150).required(),
  productName: Joi.string().trim().min(2).max(200).required(),
  startDate: Joi.date().iso().required(),
  expiryDate: Joi.date().iso().required(),
  renewalAmount: Joi.number().min(0).optional(),
  overduePerDay: Joi.number().min(0).optional(),
  overdueDays: Joi.number().integer().min(0).optional(),
  overdueAmount: Joi.number().min(0).optional(),
  renewalStatus: Joi.string()
    .valid(...RENEWAL_STATUSES)
    .optional(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional(),
  renewedAt: Joi.date().iso().optional().allow('', null),
  remarks: Joi.string().trim().optional().allow('', null),
});

export const updateAMCSchema = Joi.object({
  amcId: Joi.number().integer().positive().optional(),
  customerId: Joi.number().integer().positive().optional(),
  customerName: Joi.string().trim().min(2).max(150).optional(),
  productName: Joi.string().trim().min(2).max(200).optional(),
  startDate: Joi.date().iso().optional(),
  expiryDate: Joi.date().iso().optional(),
  renewalAmount: Joi.number().min(0).optional(),
  overduePerDay: Joi.number().min(0).optional(),
  overdueDays: Joi.number().integer().min(0).optional(),
  overdueAmount: Joi.number().min(0).optional(),
  renewalStatus: Joi.string()
    .valid(...RENEWAL_STATUSES)
    .optional(),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional(),
  renewedAt: Joi.date().iso().optional().allow('', null),
  remarks: Joi.string().trim().optional().allow('', null),
});

export const amcIdBodySchema = Joi.object({
  amcId: Joi.number().integer().positive().optional(),
});

export const updateAMCRenewalStatusSchema = Joi.object({
  amcId: Joi.number().integer().positive().optional(),
  renewalStatus: Joi.string()
    .valid(...RENEWAL_STATUSES)
    .required(),
  renewalDate: Joi.date().iso().required(),
});

export const getAllAMCSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
  paymentStatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional()
    .allow('', null),
  paymentstatus: Joi.string()
    .valid(...PAYMENT_STATUSES)
    .optional()
    .allow('', null),
  renewalStatus: Joi.string()
    .valid(...RENEWAL_STATUSES)
    .optional()
    .allow('', null),
  renewalstatus: Joi.string()
    .valid(...RENEWAL_STATUSES)
    .optional()
    .allow('', null),
});
