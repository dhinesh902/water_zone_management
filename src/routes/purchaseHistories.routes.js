import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddPurchase,
  EditPurchase,
  DeletePurchase,
  Purchasedetails,
  GetAllPurchases,
} from '../controllers/purchaseHistories.controller.js';
import {
  optionalPurchaseIdParamSchema,
  addPurchaseSchema,
  editPurchaseSchema,
  purchaseIdBodySchema,
  getAllPurchasesSchema,
} from '../validations/purchaseHistories.validation.js';

const router = express.Router();

// All purchase history routes require Bearer token; userId is read from token
router.use(ValidateToken);

router.post('/add', validate(addPurchaseSchema), AddPurchase);
router.post(
  '/update/:id?',
  validate(optionalPurchaseIdParamSchema, 'params'),
  validate(editPurchaseSchema),
  EditPurchase
);
router.post(
  '/delete/:id?',
  validate(optionalPurchaseIdParamSchema, 'params'),
  validate(purchaseIdBodySchema),
  DeletePurchase
);
router.post(
  '/details/:id?',
  validate(optionalPurchaseIdParamSchema, 'params'),
  validate(purchaseIdBodySchema),
  Purchasedetails
);
router.post('/list', validate(getAllPurchasesSchema), GetAllPurchases);

export default router;
