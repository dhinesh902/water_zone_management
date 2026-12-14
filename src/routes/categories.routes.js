import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import { uploadCategoryImage } from '../middlewares/upload.middleware.js';
import {
  CreateCategory,
  UpdateCategory,
  DeleteCategory,
  GetAllCategory,
} from '../controllers/categories.controller.js';
import {
  optionalCategoryIdParamSchema,
  createCategorySchema,
  updateCategorySchema,
  categoryIdBodySchema,
  getAllCategoriesSchema,
} from '../validations/categories.validation.js';

const router = express.Router();

// All category routes require Bearer token
router.use(ValidateToken);

router.post('/add', uploadCategoryImage(), validate(createCategorySchema), CreateCategory);
router.post(
  '/update/:id?',
  validate(optionalCategoryIdParamSchema, 'params'),
  uploadCategoryImage(),
  validate(updateCategorySchema),
  UpdateCategory
);
router.post(
  '/delete/:id?',
  validate(optionalCategoryIdParamSchema, 'params'),
  validate(categoryIdBodySchema),
  DeleteCategory
);
router.post('/list', validate(getAllCategoriesSchema), GetAllCategory);

export default router;
