import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.model';
import authService from '../services/auth.service';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';
import logger from '../utils/logger';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const validateSignup = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters')
    .matches(/^[a-zA-Z\s'-]+$/)
    .withMessage('Name can only contain letters, spaces, hyphens, and apostrophes'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
    .withMessage('Password must contain uppercase, lowercase, number, and special character'),
];

export const validateLogin = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const signup = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation failed', 400, errors.array());
  }

  const { name, email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new AppError('Email already in use', 409);
  }

  const user = await User.create({
    name,
    email,
    password,
  });

  const verificationToken = authService.generateEmailVerificationToken();
  const hashedToken = authService.hashToken(verificationToken);
  
  user.emailVerificationToken = hashedToken;
  user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); 
  await user.save();

  const ipAddress = req.ip || 'unknown';
  const { accessToken, refreshToken } = await authService.generateTokenPair(
    user._id.toString(),
    user.email,
    user.role,
    ipAddress
  );

  authService.setAuthCookies(res, accessToken, refreshToken);

  logger.info(`New user registered: ${user.email}`);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    },
  });
});

export const login = asyncHandler(async (req: Request, res: Response): Promise<void> => {

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    throw new AppError('Validation failed', 400, errors.array());
  }

  const { email, password, twoFactorCode } = req.body;

  const user = await User.findOne({ email }).select('+password +loginAttempts +lockUntil +twoFactorSecret +twoFactorEnabled +isActive');
  
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  if (!user.isActive) {
    throw new AppError('Account is deactivated', 401);
  }

  if (user.isLocked()) {
    logger.warn(`Login attempt on locked account: ${email}`);
    throw new AppError('Account is temporarily locked due to multiple failed login attempts', 423);
  }

  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    await user.incrementLoginAttempts();
    logger.warn(`Failed login attempt for: ${email}`);
    throw new AppError('Invalid credentials', 401);
  }

  if (user.twoFactorEnabled && user.twoFactorSecret) {
    if (!twoFactorCode) {
      throw new AppError('Two-factor authentication code required', 403);
    }

    const isValid = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: twoFactorCode,
      window: 2,
    });

    if (!isValid) {
      logger.warn(`Invalid 2FA code for: ${email}`);
      throw new AppError('Invalid two-factor authentication code', 401);
    }
  }

  await user.resetLoginAttempts();

  user.lastLogin = new Date();
  await user.save();

  const ipAddress = req.ip || 'unknown';
  const { accessToken, refreshToken } = await authService.generateTokenPair(
    user._id.toString(),
    user.email,
    user.role,
    ipAddress
  );

  authService.setAuthCookies(res, accessToken, refreshToken);

  logger.info(`User logged in: ${user.email}`);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
        role: user.role,
        lastMood: user.lastMood,
        twoFactorEnabled: user.twoFactorEnabled,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    },
  });
});

export const refreshToken = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { refreshToken: token } = req.cookies || req.body;

  if (!token) {
    throw new AppError('Refresh token required', 401);
  }

  const payload = await authService.verifyRefreshToken(token);
  
  if (!payload) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const ipAddress = req.ip || 'unknown';
  const { accessToken, refreshToken: newRefreshToken } = await authService.generateTokenPair(
    payload.id,
    payload.email,
    payload.role,
    ipAddress
  );

  await authService.revokeRefreshToken(token, ipAddress);

  authService.setAuthCookies(res, accessToken, newRefreshToken);

  res.status(200).json({
    success: true,
    message: 'Tokens refreshed successfully',
    data: {
      accessToken,
      refreshToken: newRefreshToken,
    },
  });
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  const { refreshToken } = req.cookies || req.body;
  const ipAddress = req.ip || 'unknown';

  if (refreshToken) {
    await authService.revokeRefreshToken(refreshToken, ipAddress);
  }

  authService.clearAuthCookies(res);

  logger.info(`User logged out: ${req.user?.email}`);

  res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const logoutAll = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const ipAddress = req.ip || 'unknown';
  await authService.revokeAllUserTokens(req.user.id, ipAddress);

  authService.clearAuthCookies(res);

  logger.info(`User logged out from all devices: ${req.user.email}`);

  res.status(200).json({
    success: true,
    message: 'Logged out from all devices successfully',
  });
});

export const enable2FA = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const user = await User.findById(req.user.id).select('+twoFactorSecret');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const secret = speakeasy.generateSecret({
    name: `Moodly (${user.email})`,
    issuer: 'Moodly',
  });

  const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url!);

  user.twoFactorSecret = secret.base32;
  await user.save();

  res.status(200).json({
    success: true,
    message: '2FA setup initiated',
    data: {
      secret: secret.base32,
      qrCode: qrCodeUrl,
    },
  });
});

export const verify2FA = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { code } = req.body;

  if (!code) {
    throw new AppError('Verification code required', 400);
  }

  const user = await User.findById(req.user.id).select('+twoFactorSecret');
  if (!user || !user.twoFactorSecret) {
    throw new AppError('2FA not initiated', 400);
  }

  const isValid = speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: code,
    window: 2,
  });

  if (!isValid) {
    throw new AppError('Invalid verification code', 401);
  }

  user.twoFactorEnabled = true;
  await user.save();

  logger.info(`2FA enabled for user: ${user.email}`);

  res.status(200).json({
    success: true,
    message: '2FA enabled successfully',
  });
});

export const disable2FA = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const { code, password } = req.body;

  if (!code || !password) {
    throw new AppError('Verification code and password required', 400);
  }

  const user = await User.findById(req.user.id).select('+password +twoFactorSecret');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new AppError('Invalid password', 401);
  }

  // Verify 2FA code
  if (user.twoFactorSecret) {
    const isValid = speakeasy.totp.verify({
      secret: user.twoFactorSecret,
      encoding: 'base32',
      token: code,
      window: 2,
    });

    if (!isValid) {
      throw new AppError('Invalid verification code', 401);
    }
  }

  // Disable 2FA
  user.twoFactorEnabled = false;
  user.twoFactorSecret = undefined;
  await user.save();

  logger.info(`2FA disabled for user: ${user.email}`);

  res.status(200).json({
    success: true,
    message: '2FA disabled successfully',
  });
});

// Get current user
export const getCurrentUser = asyncHandler(async (req: AuthRequest, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }

  const user = await User.findById(req.user.id)
    .select('name email avatar bio lastMood role preferences followerCount followingCount twoFactorEnabled isEmailVerified lastLogin createdAt');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  res.status(200).json({
    success: true,
    data: { user },
  });
});

// Google OAuth Login
export const googleAuth = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { credential } = req.body;

  if (!credential) {
    throw new AppError('Google credential is required', 400);
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    
    if (!payload) {
      throw new AppError('Invalid Google token', 401);
    }

    const { email, name, picture, sub: googleId } = payload;

    if (!email) {
      throw new AppError('Email not provided by Google', 400);
    }

    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        avatar: picture,
        googleId,
        isEmailVerified: true, 
        password: Math.random().toString(36).slice(-8) + 'A1@', 
      });

      logger.info(`New user registered via Google: ${email}`);
    } else {
      if (!user.googleId) {
        user.googleId = googleId;
        await user.save();
      }

      user.lastLogin = new Date();
      await user.save();

      logger.info(`User logged in via Google: ${email}`);
    }

    const ipAddress = req.ip || 'unknown';
    const { accessToken, refreshToken } = await authService.generateTokenPair(
      user._id.toString(),
      user.email,
      user.role,
      ipAddress
    );

    authService.setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: 'Google authentication successful',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          role: user.role,
        },
        tokens: {
          accessToken,
          refreshToken,
        },
      },
    });
  } catch (error: any) {
    logger.error('Google auth error:', error);
    throw new AppError('Google authentication failed', 401);
  }
});
