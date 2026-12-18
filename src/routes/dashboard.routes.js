import express from 'express';
import validate from '../middlewares/validate.middleware.js';
import ValidateToken from '../middlewares/validateToken.middleware.js';
import {
  DashboardData,
  DashboardMonthlySales,
} from '../controllers/dashboard.controller.js';
import { dashboardYearSchema } from '../validations/dashboard.validation.js';

const router = express.Router();

// All dashboard routes require Bearer token
router.use(ValidateToken);

router.post('/data', validate(dashboardYearSchema), DashboardData);
router.post('/monthly-sales', validate(dashboardYearSchema), DashboardMonthlySales);

export default router;
