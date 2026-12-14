import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import { uploadGalleryImage } from '../middlewares/upload.middleware.js';
import {
  AddImage,
  EditImage,
  DeleteImage,
  GetAllImages,
  UpdateImageStatus,
  GetActiveImages,
} from '../controllers/gallery.controller.js';
import {
  optionalGalleryIdParamSchema,
  addImageSchema,
  editImageSchema,
  imageIdBodySchema,
  updateImageStatusSchema,
  getAllImagesSchema,
} from '../validations/gallery.validation.js';

const router = express.Router();

// Public route (no token required)
router.post('/active', GetActiveImages);

// Protected routes (Bearer token required)
router.use(ValidateToken);

router.post('/add', uploadGalleryImage({ required: true }), validate(addImageSchema), AddImage);
router.post(
  '/update/:id?',
  validate(optionalGalleryIdParamSchema, 'params'),
  uploadGalleryImage({ required: false }),
  validate(editImageSchema),
  EditImage
);
router.post(
  '/delete/:id?',
  validate(optionalGalleryIdParamSchema, 'params'),
  validate(imageIdBodySchema),
  DeleteImage
);
router.post('/list', validate(getAllImagesSchema), GetAllImages);
router.post(
  '/status/:id?',
  validate(optionalGalleryIdParamSchema, 'params'),
  validate(updateImageStatusSchema),
  UpdateImageStatus
);

export default router;
