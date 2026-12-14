import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import { uploadProductMedia } from '../middlewares/upload.middleware.js';
import {
  AddProduct,
  EditProduct,
  DeleteProduct,
  ProductDetails,
  GetAllProducts,
  UploadProductThumbnailImage,
  UploadProductImages,
} from '../controllers/products.controller.js';
import {
  optionalProductIdParamSchema,
  addProductSchema,
  editProductSchema,
  productIdBodySchema,
  getAllProductsSchema,
} from '../validations/products.validation.js';

const router = express.Router();

// All product routes require Bearer token
router.use(ValidateToken);

router.post('/add', validate(addProductSchema), AddProduct);
router.post(
  '/update/:id?',
  validate(optionalProductIdParamSchema, 'params'),
  validate(editProductSchema),
  EditProduct
);
router.post(
  '/delete/:id?',
  validate(optionalProductIdParamSchema, 'params'),
  validate(productIdBodySchema),
  DeleteProduct
);
router.post(
  '/details/:id?',
  validate(optionalProductIdParamSchema, 'params'),
  validate(productIdBodySchema),
  ProductDetails
);
router.post('/list', validate(getAllProductsSchema), GetAllProducts);
router.post(
  '/upload-thumbnail',
  uploadProductMedia({ multiple: false }),
  UploadProductThumbnailImage
);
router.post(
  '/upload-images',
  uploadProductMedia({ multiple: true, maxCount: 10 }),
  UploadProductImages
);

export default router;
