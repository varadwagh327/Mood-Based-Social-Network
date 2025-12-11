import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getUserAnalytics,
  getWeeklySummary,
  getMonthlySummary,
} from '../controllers/analytics.controller';

const router = Router();

router.get('/weekly', authenticate, getWeeklySummary);
router.get('/monthly', authenticate, getMonthlySummary);
router.get('/range', authenticate, getUserAnalytics);

export default router;
