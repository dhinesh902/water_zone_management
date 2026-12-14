import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  CreateDealerPurchase,
  UpdateDealerPurchase,
  DeleteDealerPurchase,
  GetDealerPurchaseDetails,
  GetAllDealerPurchases,
} from '../controllers/dealerProductSales.controller.js';
import {
  optionalDealerSaleIdParamSchema,
  createDealerSaleSchema,
  updateDealerSaleSchema,
  dealerSaleIdBodySchema,
  getAllDealerPurchasesSchema,
} from '../validations/dealerProductSales.validation.js';

const router = express.Router();

// All dealer product sale routes require admin Bearer token
router.use(ValidateToken);

router.post('/add', validate(createDealerSaleSchema), CreateDealerPurchase);
router.post(
  '/update/:id?',
  validate(optionalDealerSaleIdParamSchema, 'params'),
  validate(updateDealerSaleSchema),
  UpdateDealerPurchase
);
router.post(
  '/delete/:id?',
  validate(optionalDealerSaleIdParamSchema, 'params'),
  validate(dealerSaleIdBodySchema),
  DeleteDealerPurchase
);
router.post(
  '/details/:id?',
  validate(optionalDealerSaleIdParamSchema, 'params'),
  validate(dealerSaleIdBodySchema),
  GetDealerPurchaseDetails
);
router.post('/list', validate(getAllDealerPurchasesSchema), GetAllDealerPurchases);

export default router;
