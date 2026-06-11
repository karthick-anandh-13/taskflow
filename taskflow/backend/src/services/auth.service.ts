import bcrypt from 'bcryptjs';
import { Role } from '@prisma/client';
import prisma from '../prisma/client';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt';
import { AppError } from '../utils/AppError';
import type { RegisterInput, LoginInput } from '../validators/schemas';
import { logger } from '../utils/logger';

const SALT_ROUNDS = 12;
const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResult extends AuthTokens {
  user: {
    id: string;
    email: string;
    username: string;
    role: Role;
    createdAt: Date;
  };
}

export class AuthService {
  /**
   * Register a new user
   */
  async register(input: RegisterInput): Promise<AuthResult> {
    const { email, username, password } = input;

    // Check for existing user
    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
      select: { email: true, username: true },
    });

    if (existing) {
      const field = existing.email === email ? 'email' : 'username';
      throw AppError.conflict(`User with this ${field} already exists`);
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await prisma.user.create({
      data: { email, username, passwordHash, role: Role.USER },
      select: { id: true, email: true, username: true, role: true, createdAt: true },
    });

    logger.info(`New user registered: ${user.email}`);

    const tokens = await this._generateAndStoreTokens(user.id, user.email, user.role);

    return { user, ...tokens };
  }

  /**
   * Login an existing user
   */
  async login(input: LoginInput): Promise<AuthResult> {
    const { email, password } = input;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        passwordHash: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) throw AppError.unauthorized('Invalid email or password');
    if (!user.isActive) throw AppError.unauthorized('Account has been deactivated');

    const isValidPassword = await bcrypt.compare(password, user.passwordHash);
    if (!isValidPassword) throw AppError.unauthorized('Invalid email or password');

    logger.info(`User logged in: ${user.email}`);

    const tokens = await this._generateAndStoreTokens(user.id, user.email, user.role);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...safeUser } = user;
    return { user: safeUser, ...tokens };
  }

  /**
   * Refresh access token using a valid refresh token
   */
  async refresh(refreshToken: string): Promise<AuthTokens> {
    const payload = verifyRefreshToken(refreshToken);

    const stored = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: { select: { id: true, email: true, role: true, isActive: true } } },
    });

    if (!stored || stored.expiresAt < new Date()) {
      throw AppError.unauthorized('Refresh token is invalid or expired');
    }

    if (!stored.user.isActive) {
      throw AppError.unauthorized('Account has been deactivated');
    }

    // Rotate refresh token (invalidate old, issue new)
    await prisma.refreshToken.delete({ where: { token: refreshToken } });

    return this._generateAndStoreTokens(
      stored.user.id,
      stored.user.email,
      stored.user.role
    );
  }

  /**
   * Logout user by revoking the refresh token
   */
  async logout(refreshToken: string): Promise<void> {
    await prisma.refreshToken.deleteMany({ where: { token: refreshToken } });
  }

  /**
   * Get current user profile
   */
  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        avatar: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { tasks: true } },
      },
    });

    if (!user) throw AppError.notFound('User');
    return user;
  }

  /**
   * Internal: generate tokens and persist refresh token
   */
  private async _generateAndStoreTokens(
    userId: string,
    email: string,
    role: Role
  ): Promise<AuthTokens> {
    const tokenPayload = { userId, email, role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken(tokenPayload);

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);

    await prisma.refreshToken.create({
      data: { token: refreshToken, userId, expiresAt },
    });

    // Cleanup old tokens for this user (keep last 5)
    const tokens = await prisma.refreshToken.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: 5,
      select: { id: true },
    });

    if (tokens.length > 0) {
      await prisma.refreshToken.deleteMany({
        where: { id: { in: tokens.map((t) => t.id) } },
      });
    }

    return { accessToken, refreshToken };
  }
}

export const authService = new AuthService();
