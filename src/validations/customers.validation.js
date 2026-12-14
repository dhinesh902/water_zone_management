import Joi from 'joi';

export const optionalCustomerIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addCustomerSchema = Joi.object({
  customerName: Joi.string().trim().min(2).max(150).required(),
  contactNumber: Joi.string().trim().min(7).max(20).required(),
  email: Joi.string().trim().email().max(150).optional().allow('', null),
  alternateContactNumber: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().required(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

export const editCustomerSchema = Joi.object({
  customerId: Joi.number().integer().positive().optional(),
  customerName: Joi.string().trim().min(2).max(150).optional(),
  contactNumber: Joi.string().trim().min(7).max(20).optional(),
  email: Joi.string().trim().email().max(150).optional().allow('', null),
  alternateContactNumber: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

export const customerIdBodySchema = Joi.object({
  customerId: Joi.number().integer().positive().optional(),
});

export const getAllCustomersSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
  status: Joi.string().valid('active', 'inactive').optional().allow('', null),
});

export const searchCustomerSchema = Joi.object({
  search: Joi.string().trim().optional().allow('', null),
  status: Joi.string().valid('active', 'inactive').optional().allow('', null),
});
