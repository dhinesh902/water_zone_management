import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddTestimonial,
  EditTestimonial,
  DeleteTestimonial,
  GetAllTestimonials,
  GetAllWebsiteTestimonials,
} from '../controllers/videoTestimonials.controller.js';
import {
  optionalTestimonialIdParamSchema,
  addTestimonialSchema,
  editTestimonialSchema,
  testimonialIdBodySchema,
  getAllTestimonialsSchema,
} from '../validations/videoTestimonials.validation.js';

const router = express.Router();

// Public website route (no token required)
router.post('/website/list', GetAllWebsiteTestimonials);

// Protected routes (Bearer token required)
router.use(ValidateToken);

router.post('/add', validate(addTestimonialSchema), AddTestimonial);
router.post(
  '/update/:id?',
  validate(optionalTestimonialIdParamSchema, 'params'),
  validate(editTestimonialSchema),
  EditTestimonial
);
router.post(
  '/delete/:id?',
  validate(optionalTestimonialIdParamSchema, 'params'),
  validate(testimonialIdBodySchema),
  DeleteTestimonial
);
router.post('/list', validate(getAllTestimonialsSchema), GetAllTestimonials);

export default router;
