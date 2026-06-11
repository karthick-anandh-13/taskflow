import { AppError } from '../../src/utils/AppError';

describe('AppError', () => {
  it('should create an error with message and status code', () => {
    const err = new AppError('Test error', 400);
    expect(err.message).toBe('Test error');
    expect(err.statusCode).toBe(400);
    expect(err.isOperational).toBe(true);
  });

  it('should default to 500 status code', () => {
    const err = new AppError('Server error');
    expect(err.statusCode).toBe(500);
  });

  describe('static factory methods', () => {
    it('badRequest returns 400', () => {
      const err = AppError.badRequest('Bad input');
      expect(err.statusCode).toBe(400);
    });

    it('unauthorized returns 401', () => {
      const err = AppError.unauthorized();
      expect(err.statusCode).toBe(401);
    });

    it('forbidden returns 403', () => {
      const err = AppError.forbidden();
      expect(err.statusCode).toBe(403);
    });

    it('notFound returns 404', () => {
      const err = AppError.notFound('Task');
      expect(err.statusCode).toBe(404);
      expect(err.message).toBe('Task not found');
    });

    it('conflict returns 409', () => {
      const err = AppError.conflict('Email exists');
      expect(err.statusCode).toBe(409);
    });
  });

  it('should be instance of Error', () => {
    const err = new AppError('Test');
    expect(err instanceof Error).toBe(true);
    expect(err instanceof AppError).toBe(true);
  });
});
