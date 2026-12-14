import Joi from 'joi';

const SERVICE_TYPES = ['complaint', 'maintenance', 'repair', 'installation', 'general'];
const SERVICE_PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const SERVICE_STATUSES = ['pending', 'inprogress', 'completed', 'cancelled', 'rescheduled'];

export const optionalServiceIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addServiceSchema = Joi.object({
  customerId: Joi.number().integer().positive().required(),
  customerName: Joi.string().trim().min(2).max(150).required(),
  invoiceId: Joi.number().integer().positive().optional().allow(null),
  serviceType: Joi.string()
    .valid(...SERVICE_TYPES)
    .required(),
  serviceTitle: Joi.string().trim().min(2).max(200).required(),
  description: Joi.string().trim().optional().allow('', null),
  serviceDate: Joi.date().iso().required(),
  serviceCharge: Joi.number().min(0).optional(),
  nextServiceDate: Joi.date().iso().optional().allow('', null),
  priority: Joi.string()
    .valid(...SERVICE_PRIORITIES)
    .optional(),
  status: Joi.string()
    .valid(...SERVICE_STATUSES)
    .optional(),
});

export const updateServiceSchema = Joi.object({
  serviceId: Joi.number().integer().positive().optional(),
  customerId: Joi.number().integer().positive().optional(),
  customerName: Joi.string().trim().min(2).max(150).optional(),
  invoiceId: Joi.number().integer().positive().optional().allow(null),
  serviceType: Joi.string()
    .valid(...SERVICE_TYPES)
    .optional(),
  serviceTitle: Joi.string().trim().min(2).max(200).optional(),
  description: Joi.string().trim().optional().allow('', null),
  serviceDate: Joi.date().iso().optional(),
  serviceCharge: Joi.number().min(0).optional(),
  nextServiceDate: Joi.date().iso().optional().allow('', null),
  priority: Joi.string()
    .valid(...SERVICE_PRIORITIES)
    .optional(),
  status: Joi.string()
    .valid(...SERVICE_STATUSES)
    .optional(),
});

export const serviceIdBodySchema = Joi.object({
  serviceId: Joi.number().integer().positive().optional(),
});

export const getAllServicesSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
  status: Joi.string()
    .valid(...SERVICE_STATUSES)
    .optional()
    .allow('', null),
});
