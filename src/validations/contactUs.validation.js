import Joi from 'joi';

export const optionalContactUsIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addContactUsSchema = Joi.object({
  intrestedname: Joi.string().trim().max(150).optional().allow('', null),
  name: Joi.string().trim().min(2).max(150).required(),
  mobile: Joi.string().trim().min(7).max(20).required(),
  needhelpname: Joi.string().trim().max(200).optional().allow('', null),
  email: Joi.string().trim().email().max(150).optional().allow('', null),
  notes: Joi.string().trim().optional().allow('', null),
});

export const contactUsIdBodySchema = Joi.object({
  contactId: Joi.number().integer().positive().optional(),
});

export const getAllContactUsSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
});
