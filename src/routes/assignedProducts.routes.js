import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddAssignedProducts,
  EditAssignedProducts,
  DeleteAssigning,
  GetAllAssignings,
  AssignedProductsList,
} from '../controllers/assignedProducts.controller.js';
import {
  optionalAssigningIdParamSchema,
  addAssignedProductsSchema,
  editAssignedProductsSchema,
  assigningIdBodySchema,
  getAllAssigningsSchema,
} from '../validations/assignedProducts.validation.js';

const router = express.Router();

// All assigned products routes require Bearer token
router.use(ValidateToken);

router.post('/add', validate(addAssignedProductsSchema), AddAssignedProducts);
router.post(
  '/update/:id?',
  validate(optionalAssigningIdParamSchema, 'params'),
  validate(editAssignedProductsSchema),
  EditAssignedProducts
);
router.post(
  '/delete/:id?',
  validate(optionalAssigningIdParamSchema, 'params'),
  validate(assigningIdBodySchema),
  DeleteAssigning
);
router.post('/list', validate(getAllAssigningsSchema), GetAllAssignings);
router.post('/my-products', AssignedProductsList);

export default router;
