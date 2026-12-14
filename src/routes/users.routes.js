import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  RegisterAdmin,
  LoginAdmin,
  RegisterDealer,
  LoginDealer,
  UpdateDealerStatus,
  UpdateDealerProfile,
  DeleteDealer,
  GetAdminDetails,
  UpdateAdminDetails,
  GetDealerDetails,
  GetAllDealers,
  CreateFranchise,
  UpdateFranchise,
  DeleteFranchise,
  FranchiseDetails,
  GetAllFranchises,
  FranchiseLogin,
  UpdateFranchiseStatus,
} from '../controllers/users.controller.js';
import {
  registerAdminSchema,
  registerDealerSchema,
  loginSchema,
  updateAdminDetailsSchema,
  updateDealerStatusSchema,
  updateDealerProfileSchema,
  deleteDealerSchema,
  getDealerDetailsSchema,
  getAllDealersSchema,
  optionalIdParamSchema,
  createFranchiseSchema,
  updateFranchiseSchema,
  franchiseIdBodySchema,
  getAllFranchisesSchema,
  updateFranchiseStatusSchema,
} from '../validations/users.validation.js';

const router = express.Router();

// Public routes (no token required)
router.post('/admin/register', validate(registerAdminSchema), RegisterAdmin);
router.post('/admin/login', validate(loginSchema), LoginAdmin);
router.post('/dealer/login', validate(loginSchema), LoginDealer);
router.post('/franchise/login', validate(loginSchema), FranchiseLogin);

// Protected routes (Bearer token required; userId & userType read from token)
router.use(ValidateToken);

// Admin routes
router.post('/admin/details', GetAdminDetails);
router.post('/admin/update', validate(updateAdminDetailsSchema), UpdateAdminDetails);

// Dealer routes
router.post('/dealer/register', validate(registerDealerSchema), RegisterDealer);
router.post('/dealer/list', validate(getAllDealersSchema), GetAllDealers);
router.post(
  '/dealer/details/:id?',
  validate(optionalIdParamSchema, 'params'),
  validate(getDealerDetailsSchema),
  GetDealerDetails
);
router.post('/dealer/status', validate(updateDealerStatusSchema), UpdateDealerStatus);
router.post('/dealer/update', validate(updateDealerProfileSchema), UpdateDealerProfile);
router.post('/dealer/delete', validate(deleteDealerSchema), DeleteDealer);

// Franchise routes
router.post('/franchise/create', validate(createFranchiseSchema), CreateFranchise);
router.post(
  '/franchise/update/:id?',
  validate(optionalIdParamSchema, 'params'),
  validate(updateFranchiseSchema),
  UpdateFranchise
);
router.post(
  '/franchise/delete/:id?',
  validate(optionalIdParamSchema, 'params'),
  validate(franchiseIdBodySchema),
  DeleteFranchise
);
router.post(
  '/franchise/details/:id?',
  validate(optionalIdParamSchema, 'params'),
  validate(franchiseIdBodySchema),
  FranchiseDetails
);
router.post('/franchise/list', validate(getAllFranchisesSchema), GetAllFranchises);
router.post(
  '/franchise/status/:id?',
  validate(optionalIdParamSchema, 'params'),
  validate(updateFranchiseStatusSchema),
  UpdateFranchiseStatus
);

export default router;
