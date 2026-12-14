import Joi from 'joi';

export const optionalTestimonialIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const addTestimonialSchema = Joi.object({
  videoname: Joi.string().trim().min(2).max(200).required(),
  videourl: Joi.string().trim().max(500).required(),
});

export const editTestimonialSchema = Joi.object({
  testimonialId: Joi.number().integer().positive().optional(),
  videoname: Joi.string().trim().min(2).max(200).optional(),
  videourl: Joi.string().trim().max(500).optional(),
});

export const testimonialIdBodySchema = Joi.object({
  testimonialId: Joi.number().integer().positive().optional(),
});

export const getAllTestimonialsSchema = Joi.object({
  fromDate: Joi.date().iso().optional().allow('', null),
  toDate: Joi.date().iso().optional().allow('', null),
  fromdate: Joi.date().iso().optional().allow('', null),
  todate: Joi.date().iso().optional().allow('', null),
});
