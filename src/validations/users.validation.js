import Joi from 'joi';

export const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required(),
});

export const optionalIdParamSchema = Joi.object({
  id: Joi.number().integer().positive().optional(),
});

export const registerAdminSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  email: Joi.string().trim().email().max(150).required(),
  mobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  password: Joi.string().min(6).max(128).required(),
  status: Joi.string().valid('active', 'inactive').optional(),
});

export const registerDealerSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  email: Joi.string().trim().email().max(150).required(),
  mobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  password: Joi.string().min(6).max(128).required(),
  status: Joi.string().valid('active', 'inactive').optional(),
  companyName: Joi.string().trim().max(200).optional().allow('', null),
  contactPerson: Joi.string().trim().max(150).optional().allow('', null),
  alternateMobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().optional().allow('', null),
  city: Joi.string().trim().max(100).optional().allow('', null),
  state: Joi.string().trim().max(100).optional().allow('', null),
  pincode: Joi.string().trim().max(20).optional().allow('', null),
  gstNumber: Joi.string().trim().max(50).optional().allow('', null),
  website: Joi.string().trim().max(255).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().required(),
});

export const updateDealerStatusSchema = Joi.object({
  dealerId: Joi.number().integer().positive().required(),
  status: Joi.string().valid('active', 'inactive').required(),
});

export const deleteDealerSchema = Joi.object({
  dealerId: Joi.number().integer().positive().required(),
});

export const getDealerDetailsSchema = Joi.object({
  dealerId: Joi.number().integer().positive().optional(),
});

export const getAllDealersSchema = Joi.object({
  status: Joi.string().valid('active', 'inactive').optional().allow('', null),
  search: Joi.string().trim().optional().allow('', null),
});

export const createFranchiseSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).required(),
  email: Joi.string().trim().email().max(150).required(),
  mobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  password: Joi.string().min(6).max(128).required(),
  status: Joi.string().valid('active', 'inactive').optional(),
  companyName: Joi.string().trim().max(200).optional().allow('', null),
  contactPerson: Joi.string().trim().max(150).optional().allow('', null),
  alternateMobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().optional().allow('', null),
  city: Joi.string().trim().max(100).optional().allow('', null),
  state: Joi.string().trim().max(100).optional().allow('', null),
  pincode: Joi.string().trim().max(20).optional().allow('', null),
  gstNumber: Joi.string().trim().max(50).optional().allow('', null),
  website: Joi.string().trim().max(255).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
});

export const updateFranchiseSchema = Joi.object({
  franchiseId: Joi.number().integer().positive().optional(),
  name: Joi.string().trim().min(2).max(150).optional(),
  email: Joi.string().trim().email().max(150).optional(),
  mobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  status: Joi.string().valid('active', 'inactive').optional(),
  companyName: Joi.string().trim().max(200).optional().allow('', null),
  contactPerson: Joi.string().trim().max(150).optional().allow('', null),
  alternateMobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().optional().allow('', null),
  city: Joi.string().trim().max(100).optional().allow('', null),
  state: Joi.string().trim().max(100).optional().allow('', null),
  pincode: Joi.string().trim().max(20).optional().allow('', null),
  gstNumber: Joi.string().trim().max(50).optional().allow('', null),
  website: Joi.string().trim().max(255).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
});

export const franchiseIdBodySchema = Joi.object({
  franchiseId: Joi.number().integer().positive().optional(),
});

export const getAllFranchisesSchema = Joi.object({
  status: Joi.string().valid('active', 'inactive').optional().allow('', null),
  search: Joi.string().trim().optional().allow('', null),
});

export const updateFranchiseStatusSchema = Joi.object({
  franchiseId: Joi.number().integer().positive().optional(),
  status: Joi.string().valid('active', 'inactive').required(),
});

export const updateAdminDetailsSchema = Joi.object({
  name: Joi.string().trim().min(2).max(150).optional(),
  email: Joi.string().trim().email().max(150).optional(),
  mobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  status: Joi.string().valid('active', 'inactive').optional(),
  companyName: Joi.string().trim().max(200).optional().allow('', null),
  contactPerson: Joi.string().trim().max(150).optional().allow('', null),
  alternateMobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().optional().allow('', null),
  city: Joi.string().trim().max(100).optional().allow('', null),
  state: Joi.string().trim().max(100).optional().allow('', null),
  pincode: Joi.string().trim().max(20).optional().allow('', null),
  gstNumber: Joi.string().trim().max(50).optional().allow('', null),
  website: Joi.string().trim().max(255).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
});

export const updateDealerProfileSchema = Joi.object({
  dealerId: Joi.number().integer().positive().optional(),
  name: Joi.string().trim().min(2).max(150).optional(),
  email: Joi.string().trim().email().max(150).optional(),
  mobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  companyName: Joi.string().trim().max(200).optional().allow('', null),
  contactPerson: Joi.string().trim().max(150).optional().allow('', null),
  alternateMobile: Joi.string().trim().min(7).max(20).optional().allow('', null),
  address: Joi.string().trim().optional().allow('', null),
  city: Joi.string().trim().max(100).optional().allow('', null),
  state: Joi.string().trim().max(100).optional().allow('', null),
  pincode: Joi.string().trim().max(20).optional().allow('', null),
  gstNumber: Joi.string().trim().max(50).optional().allow('', null),
  website: Joi.string().trim().max(255).optional().allow('', null),
  description: Joi.string().trim().optional().allow('', null),
}).min(1);
