import { Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { verifyAccessToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';
import prisma from '../prisma/client';
import { logger } from '../utils/logger';

/**
 * Authenticate incoming requests by verifying the JWT access token.
 * Token must be in Authorization header: Bearer <token>
 */
export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw AppError.unauthorized('Missing or malformed Authorization header');
    }

    const token = authHeader.substring(7);
    const payload = verifyAccessToken(token);

    // Verify user still exists and is active
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      throw AppError.unauthorized('User not found or account deactivated');
    }

    req.user = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Authorize based on roles. Must be used after `authenticate`.
 */
export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(AppError.unauthorized());
      return;
    }

    if (!roles.includes(req.user.role as Role)) {
      logger.warn(`Unauthorized access attempt by user ${req.user.userId} for role ${req.user.role}`);
      next(AppError.forbidden('You do not have permission to perform this action'));
      return;
    }

    next();
  };
}

/**
 * Authenticate Socket.IO connections
 */
export function authenticateSocket(token: string): { userId: string; email: string; role: string } {
  if (!token) throw AppError.unauthorized('No token provided');
  const payload = verifyAccessToken(token);
  return { userId: payload.userId, email: payload.email, role: payload.role };
}
