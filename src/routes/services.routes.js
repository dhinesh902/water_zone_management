import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddService,
  UpdateService,
  DeleteService,
  GetServiceDetails,
  GetAllServices,
} from '../controllers/services.controller.js';
import {
  optionalServiceIdParamSchema,
  addServiceSchema,
  updateServiceSchema,
  serviceIdBodySchema,
  getAllServicesSchema,
} from '../validations/services.validation.js';

const router = express.Router();

// All service routes require Bearer token; userId is read from token
router.use(ValidateToken);

router.post('/add', validate(addServiceSchema), AddService);
router.post(
  '/update/:id?',
  validate(optionalServiceIdParamSchema, 'params'),
  validate(updateServiceSchema),
  UpdateService
);
router.post(
  '/delete/:id?',
  validate(optionalServiceIdParamSchema, 'params'),
  validate(serviceIdBodySchema),
  DeleteService
);
router.post(
  '/details/:id?',
  validate(optionalServiceIdParamSchema, 'params'),
  validate(serviceIdBodySchema),
  GetServiceDetails
);
router.post('/list', validate(getAllServicesSchema), GetAllServices);

export default router;
