import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from './AppError';

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  type: 'access' | 'refresh';
}

/**
 * Generate an access token (short-lived)
 */
export function generateAccessToken(payload: Omit<TokenPayload, 'type'>): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new AppError('JWT_SECRET not configured', 500);

  return jwt.sign(
    { ...payload, type: 'access' },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
}

/**
 * Generate a refresh token (long-lived)
 */
export function generateRefreshToken(payload: Omit<TokenPayload, 'type'>): string {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new AppError('JWT_REFRESH_SECRET not configured', 500);

  return jwt.sign(
    { ...payload, type: 'refresh', jti: uuidv4() },
    secret,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
}

/**
 * Verify an access token
 */
export function verifyAccessToken(token: string): TokenPayload {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new AppError('JWT_SECRET not configured', 500);

  try {
    const payload = jwt.verify(token, secret) as TokenPayload;
    if (payload.type !== 'access') {
      throw new AppError('Invalid token type', 401);
    }
    return payload;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError('Access token expired', 401);
    }
    throw new AppError('Invalid access token', 401);
  }
}

/**
 * Verify a refresh token
 */
export function verifyRefreshToken(token: string): TokenPayload {
  const secret = process.env.JWT_REFRESH_SECRET;
  if (!secret) throw new AppError('JWT_REFRESH_SECRET not configured', 500);

  try {
    const payload = jwt.verify(token, secret) as TokenPayload;
    if (payload.type !== 'refresh') {
      throw new AppError('Invalid token type', 401);
    }
    return payload;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof jwt.TokenExpiredError) {
      throw new AppError('Refresh token expired', 401);
    }
    throw new AppError('Invalid refresh token', 401);
  }
}
