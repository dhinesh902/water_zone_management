import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddGroupPurchase,
  EditGroupPurchase,
  GroupPurchaseDetails,
  DeleteGroupPurchase,
  GetAllGroupPurchase,
} from '../controllers/groupPurchases.controller.js';
import {
  optionalGroupPurchaseIdParamSchema,
  addGroupPurchaseSchema,
  editGroupPurchaseSchema,
  groupPurchaseIdBodySchema,
  getAllGroupPurchasesSchema,
} from '../validations/groupPurchases.validation.js';

const router = express.Router();

// All group purchase routes require Bearer token; userId is read from token
router.use(ValidateToken);

router.post('/add', validate(addGroupPurchaseSchema), AddGroupPurchase);
router.post(
  '/update/:id?',
  validate(optionalGroupPurchaseIdParamSchema, 'params'),
  validate(editGroupPurchaseSchema),
  EditGroupPurchase
);
router.post(
  '/details/:id?',
  validate(optionalGroupPurchaseIdParamSchema, 'params'),
  validate(groupPurchaseIdBodySchema),
  GroupPurchaseDetails
);
router.post(
  '/delete/:id?',
  validate(optionalGroupPurchaseIdParamSchema, 'params'),
  validate(groupPurchaseIdBodySchema),
  DeleteGroupPurchase
);
router.post('/list', validate(getAllGroupPurchasesSchema), GetAllGroupPurchase);

export default router;
