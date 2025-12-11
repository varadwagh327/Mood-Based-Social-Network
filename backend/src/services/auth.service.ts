import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { Response } from 'express';
import RefreshToken from '../models/RefreshToken.model';
import logger from '../utils/logger';

export interface TokenPayload {
  id: string;
  email: string;
  role: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  // Generate access token
  generateAccessToken(payload: TokenPayload): string {
    const secret = process.env.JWT_ACCESS_SECRET;
    if (!secret) {
      throw new Error('JWT_ACCESS_SECRET is not defined');
    }

    return jwt.sign(payload, secret, {
      expiresIn: process.env.JWT_ACCESS_EXPIRE || '15m',
      issuer: 'moodly-api',
      audience: 'moodly-users',
    } as any);
  }

  // Generate refresh token
  async generateRefreshToken(
    userId: string,
    ipAddress: string
  ): Promise<string> {
    const secret = process.env.JWT_REFRESH_SECRET;
    if (!secret) {
      throw new Error('JWT_REFRESH_SECRET is not defined');
    }

    // Generate unique token
    const token = jwt.sign({ id: userId }, secret, {
      expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d',
      issuer: 'moodly-api',
      audience: 'moodly-users',
    } as any);

    // Calculate expiration date
    const expiresAt = new Date();
    const expireDays = parseInt(process.env.JWT_REFRESH_EXPIRE?.replace('d', '') || '7');
    expiresAt.setDate(expiresAt.getDate() + expireDays);

    // Store refresh token in database
    await RefreshToken.create({
      userId,
      token,
      expiresAt,
      createdByIp: ipAddress,
    });

    return token;
  }

  // Generate both tokens
  async generateTokenPair(
    userId: string,
    email: string,
    role: string,
    ipAddress: string
  ): Promise<TokenPair> {
    const accessToken = this.generateAccessToken({ id: userId, email, role });
    const refreshToken = await this.generateRefreshToken(userId, ipAddress);

    return { accessToken, refreshToken };
  }

  // Verify refresh token
  async verifyRefreshToken(token: string): Promise<TokenPayload | null> {
    try {
      const secret = process.env.JWT_REFRESH_SECRET;
      if (!secret) {
        throw new Error('JWT_REFRESH_SECRET is not defined');
      }

      // Verify JWT signature
      jwt.verify(token, secret) as { id: string };

      // Check if token exists in database and is active
      const refreshToken = await RefreshToken.findOne({ token }).populate('userId');
      
      if (!refreshToken) {
        logger.warn('Refresh token not found in database');
        return null;
      }

      if (refreshToken.isRevoked) {
        logger.warn('Attempted use of revoked refresh token');
        return null;
      }

      if (refreshToken.isExpired) {
        logger.warn('Attempted use of expired refresh token');
        return null;
      }

      const user = refreshToken.userId as any;
      return {
        id: user._id.toString(),
        email: user.email,
        role: user.role,
      };
    } catch (error) {
      logger.error('Error verifying refresh token:', error);
      return null;
    }
  }

  // Revoke refresh token
  async revokeRefreshToken(token: string, ipAddress: string): Promise<void> {
    const refreshToken = await RefreshToken.findOne({ token });
    
    if (refreshToken && !refreshToken.isRevoked) {
      refreshToken.revokedAt = new Date();
      refreshToken.revokedByIp = ipAddress;
      await refreshToken.save();
      logger.info(`Refresh token revoked from IP: ${ipAddress}`);
    }
  }

  // Revoke all user's refresh tokens
  async revokeAllUserTokens(userId: string, ipAddress: string): Promise<void> {
    await RefreshToken.updateMany(
      { userId, revokedAt: { $exists: false } },
      {
        $set: {
          revokedAt: new Date(),
          revokedByIp: ipAddress,
        },
      }
    );
    logger.info(`All refresh tokens revoked for user ${userId}`);
  }

  // Clean up expired tokens
  async cleanupExpiredTokens(): Promise<void> {
    const result = await RefreshToken.deleteMany({
      expiresAt: { $lt: new Date() },
    });
    logger.info(`Cleaned up ${result.deletedCount} expired refresh tokens`);
  }

  // Set secure cookies
  setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
    const isProduction = process.env.NODE_ENV === 'production';

    // Access token cookie (short-lived)
    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      maxAge: 15 * 60 * 1000, // 15 minutes
      path: '/',
    });

    // Refresh token cookie (long-lived)
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? 'strict' : 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      path: '/api/v1/auth/refresh',
    });
  }

  // Clear auth cookies
  clearAuthCookies(res: Response): void {
    res.clearCookie('accessToken', { path: '/' });
    res.clearCookie('refreshToken', { path: '/api/v1/auth/refresh' });
  }

  // Generate email verification token
  generateEmailVerificationToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Generate password reset token
  generatePasswordResetToken(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  // Hash token for storage
  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}

export default new AuthService();
