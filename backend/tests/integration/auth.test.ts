/**
 * Integration tests for Auth API endpoints.
 * These tests mock Prisma to avoid needing a real DB in CI.
 */
import request from 'supertest';
import { createApp } from '../../src/app';
import { Application } from 'express';

// Mock prisma client
jest.mock('../../src/prisma/client', () => ({
  __esModule: true,
  default: {
    user: {
      findFirst: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      delete: jest.fn(),
      deleteMany: jest.fn(),
    },
    $connect: jest.fn(),
    $on: jest.fn(),
  },
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const mockPrisma = require('../../src/prisma/client').default;

const bcrypt = require('bcryptjs');

let app: Application;

beforeAll(() => {
  app = createApp();
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('POST /api/auth/register', () => {
  const validBody = {
    email: 'test@example.com',
    username: 'testuser',
    password: 'Test@1234',
  };

  it('should register a new user successfully', async () => {
    mockPrisma.user.findFirst.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: 'uuid-123',
      email: validBody.email,
      username: validBody.username,
      role: 'USER',
      createdAt: new Date(),
    });
    mockPrisma.refreshToken.create.mockResolvedValue({});

    const res = await request(app).post('/api/auth/register').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('accessToken');
    expect(res.body.data).toHaveProperty('refreshToken');
    expect(res.body.data.user.email).toBe(validBody.email);
  });

  it('should return 422 for invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validBody, email: 'not-an-email' });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
  });

  it('should return 422 for weak password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validBody, password: 'weak' });

    expect(res.status).toBe(422);
  });

  it('should return 409 if user already exists', async () => {
    mockPrisma.user.findFirst.mockResolvedValue({
      email: validBody.email,
      username: validBody.username,
    });

    const res = await request(app).post('/api/auth/register').send(validBody);

    expect(res.status).toBe(409);
  });
});

describe('POST /api/auth/login', () => {
  it('should login with valid credentials', async () => {
    const passwordHash = await bcrypt.hash('Test@1234', 12);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'uuid-123',
      email: 'test@example.com',
      username: 'testuser',
      role: 'USER',
      passwordHash,
      isActive: true,
      createdAt: new Date(),
    });
    mockPrisma.refreshToken.create.mockResolvedValue({});

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'Test@1234' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveProperty('accessToken');
  });

  it('should return 401 for wrong password', async () => {
    const passwordHash = await bcrypt.hash('Test@1234', 12);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'uuid-123',
      email: 'test@example.com',
      passwordHash,
      isActive: true,
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'WrongPass!' });

    expect(res.status).toBe(401);
  });

  it('should return 401 for non-existent user', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'Test@1234' });

    expect(res.status).toBe(401);
  });
});

describe('GET /health', () => {
  it('should return health status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
