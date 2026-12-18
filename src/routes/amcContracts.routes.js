import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddAMC,
  UpdateAMC,
  DeletAMC,
  AMCDetails,
  GetAllAmc,
  ExpiryAmc,
  UpdateAMCRenewalStatus,
} from '../controllers/amcContracts.controller.js';
import {
  optionalAMCIdParamSchema,
  addAMCSchema,
  updateAMCSchema,
  amcIdBodySchema,
  getAllAMCSchema,
  updateAMCRenewalStatusSchema,
} from '../validations/amcContracts.validation.js';

const router = express.Router();

// All AMC routes require Bearer token; createdBy is read from token
router.use(ValidateToken);

router.post('/add', validate(addAMCSchema), AddAMC);
router.post(
  '/update/:id?',
  validate(optionalAMCIdParamSchema, 'params'),
  validate(updateAMCSchema),
  UpdateAMC
);
router.post(
  '/delete/:id?',
  validate(optionalAMCIdParamSchema, 'params'),
  validate(amcIdBodySchema),
  DeletAMC
);
router.post(
  '/details/:id?',
  validate(optionalAMCIdParamSchema, 'params'),
  validate(amcIdBodySchema),
  AMCDetails
);
router.post('/list', validate(getAllAMCSchema), GetAllAmc);
router.post('/expiry', ExpiryAmc);
router.post(
  '/renewal-status/:id?',
  validate(optionalAMCIdParamSchema, 'params'),
  validate(updateAMCRenewalStatusSchema),
  UpdateAMCRenewalStatus
);

export default router;
