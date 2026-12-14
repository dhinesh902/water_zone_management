import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  CreateFranchisePurchase,
  UpdateFranchisePurchase,
  DeleteFranchisePurchase,
  GetFranchisePurchaseDetails,
  GetAllFranchisePurchases,
} from '../controllers/franchiseProductSales.controller.js';
import {
  optionalSaleIdParamSchema,
  createFranchiseSaleSchema,
  updateFranchiseSaleSchema,
  saleIdBodySchema,
  getAllFranchisePurchasesSchema,
} from '../validations/franchiseProductSales.validation.js';

const router = express.Router();

// All franchise product sale routes require admin Bearer token
router.use(ValidateToken);

router.post('/add', validate(createFranchiseSaleSchema), CreateFranchisePurchase);
router.post(
  '/update/:id?',
  validate(optionalSaleIdParamSchema, 'params'),
  validate(updateFranchiseSaleSchema),
  UpdateFranchisePurchase
);
router.post(
  '/delete/:id?',
  validate(optionalSaleIdParamSchema, 'params'),
  validate(saleIdBodySchema),
  DeleteFranchisePurchase
);
router.post(
  '/details/:id?',
  validate(optionalSaleIdParamSchema, 'params'),
  validate(saleIdBodySchema),
  GetFranchisePurchaseDetails
);
router.post('/list', validate(getAllFranchisePurchasesSchema), GetAllFranchisePurchases);

export default router;
