import { Router } from 'express';
import {
  signup,
  login,
  refreshToken,
  logout,
  logoutAll,
  enable2FA,
  verify2FA,
  disable2FA,
  getCurrentUser,
  validateSignup,
  validateLogin,
  googleAuth,
} from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/signup', validateSignup, signup);
router.post('/login', validateLogin, login);
router.post('/refresh', refreshToken);
router.post('/google', googleAuth);

router.post('/logout', authenticate, logout);
router.post('/logout-all', authenticate, logoutAll);
router.get('/me', authenticate, getCurrentUser);

router.post('/2fa/enable', authenticate, enable2FA);
router.post('/2fa/verify', authenticate, verify2FA);
router.post('/2fa/disable', authenticate, disable2FA);

export default router;
