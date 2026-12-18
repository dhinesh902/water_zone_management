import Joi from 'joi';

export const dashboardYearSchema = Joi.object({
  year: Joi.number().integer().min(2000).max(2100).optional().allow('', null),
});
