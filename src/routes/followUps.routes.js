import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  AddFollowup,
  EditFollowup,
  DeleteFollowup,
  GetAllFollowups,
  GetFollowupDetails,
} from '../controllers/followUps.controller.js';
import {
  optionalFollowUpIdParamSchema,
  addFollowUpSchema,
  editFollowUpSchema,
  followUpIdBodySchema,
  getAllFollowUpsSchema,
} from '../validations/followUps.validation.js';

const router = express.Router();

// All follow-up routes require Bearer token; userId is read from token
router.use(ValidateToken);

router.post('/add', validate(addFollowUpSchema), AddFollowup);
router.post(
  '/update/:id?',
  validate(optionalFollowUpIdParamSchema, 'params'),
  validate(editFollowUpSchema),
  EditFollowup
);
router.post(
  '/delete/:id?',
  validate(optionalFollowUpIdParamSchema, 'params'),
  validate(followUpIdBodySchema),
  DeleteFollowup
);
router.post('/list', validate(getAllFollowUpsSchema), GetAllFollowups);
router.post(
  '/details/:id?',
  validate(optionalFollowUpIdParamSchema, 'params'),
  validate(followUpIdBodySchema),
  GetFollowupDetails
);

export default router;
