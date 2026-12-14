import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddContactUs,
  DeleteContactUs,
  GetAllContactUs,
} from '../controllers/contactUs.controller.js';
import {
  optionalContactUsIdParamSchema,
  addContactUsSchema,
  contactUsIdBodySchema,
  getAllContactUsSchema,
} from '../validations/contactUs.validation.js';

const router = express.Router();

// Public route (website contact form submission without token)
router.post('/add', validate(addContactUsSchema), AddContactUs);

// Protected routes (Bearer token required)
router.use(ValidateToken);

router.post(
  '/delete/:id?',
  validate(optionalContactUsIdParamSchema, 'params'),
  validate(contactUsIdBodySchema),
  DeleteContactUs
);
router.post('/list', validate(getAllContactUsSchema), GetAllContactUs);

export default router;
