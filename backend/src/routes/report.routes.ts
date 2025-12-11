import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import {
  createReport,
  getUserReports,
  getAllReports,
  updateReportStatus,
  validateReport,
} from '../controllers/report.controller';

const router = Router();

// User routes
router.post('/', authenticate, validateReport, createReport);
router.get('/my-reports', authenticate, getUserReports);

// Moderator/Admin routes
router.get('/', authenticate, authorize('moderator', 'admin'), getAllReports);
router.patch('/:id/status', authenticate, authorize('moderator', 'admin'), updateReportStatus);

export default router;
