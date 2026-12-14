import Joi from 'joi';

const FOLLOW_UP_TYPES = [
  'enquiry',
  'quotation',
  'order',
  'payment',
  'installation',
  'service',
  'general',
];
const FOLLOW_UP_PRIORITIES = ['low', 'medium', 'high', 'urgent'];
const FOLLOW_UP_STATUSES = ['pending', 'inprogress', 'completed', 'rescheduled', 'cancelled'];

export const optionalFollowUpIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addFollowUpSchema = Joi.object({
  customerId: Joi.number().integer().positive().required(),
  customerName: Joi.string().trim().min(2).max(150).required(),
  followUpType: Joi.string()
    .valid(...FOLLOW_UP_TYPES)
    .required(),
  description: Joi.string().trim().optional().allow('', null),
  followUpDate: Joi.date().iso().required(),
  followUpTime: Joi.string().trim().max(20).optional().allow('', null),
  priority: Joi.string()
    .valid(...FOLLOW_UP_PRIORITIES)
    .optional(),
  status: Joi.string()
    .valid(...FOLLOW_UP_STATUSES)
    .optional(),
});

export const editFollowUpSchema = Joi.object({
  followUpId: Joi.number().integer().positive().optional(),
  customerId: Joi.number().integer().positive().optional(),
  customerName: Joi.string().trim().min(2).max(150).optional(),
  followUpType: Joi.string()
    .valid(...FOLLOW_UP_TYPES)
    .optional(),
  description: Joi.string().trim().optional().allow('', null),
  followUpDate: Joi.date().iso().optional(),
  followUpTime: Joi.string().trim().max(20).optional().allow('', null),
  priority: Joi.string()
    .valid(...FOLLOW_UP_PRIORITIES)
    .optional(),
  status: Joi.string()
    .valid(...FOLLOW_UP_STATUSES)
    .optional(),
});

export const followUpIdBodySchema = Joi.object({
  followUpId: Joi.number().integer().positive().optional(),
});

export const getAllFollowUpsSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  status: Joi.string()
    .valid(...FOLLOW_UP_STATUSES)
    .optional()
    .allow('', null),
  priority: Joi.string()
    .valid(...FOLLOW_UP_PRIORITIES)
    .optional()
    .allow('', null),
});
