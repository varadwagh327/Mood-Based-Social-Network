import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  getSuggestions,
  validateSuggestionRequest,
} from '../controllers/controller';

const router = Router();

// AI suggestion endpoint
router.post('/suggest', authenticate, validateSuggestionRequest, getSuggestions);

export default router;
