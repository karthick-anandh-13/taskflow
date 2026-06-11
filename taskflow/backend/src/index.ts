import 'dotenv/config';
import http from 'http';
import { createApp } from './app';
import { initSocketServer } from './socket/socketServer';
import prisma from './prisma/client';
import { logger } from './utils/logger';

const PORT = parseInt(process.env.PORT || '5000', 10);

async function bootstrap() {
  // Test database connection
  try {
    await prisma.$connect();
    logger.info('✅ Database connected');
  } catch (err) {
    logger.error('❌ Database connection failed:', err);
    process.exit(1);
  }

  const app = createApp();
  const httpServer = http.createServer(app);

  // Initialize Socket.IO
  initSocketServer(httpServer);

  httpServer.listen(PORT, () => {
    logger.info(`🚀 TaskFlow API running on http://localhost:${PORT}`);
    logger.info(`🔌 Socket.IO server ready`);
    logger.info(`📊 Health check: http://localhost:${PORT}/health`);
  });

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    httpServer.close(async () => {
      await prisma.$disconnect();
      logger.info('Server closed');
      process.exit(0);
    });
    // Force exit after 10 seconds
    setTimeout(() => process.exit(1), 10_000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Handle unhandled rejections
  process.on('unhandledRejection', (reason: unknown) => {
    logger.error('Unhandled Promise Rejection:', reason);
  });

  process.on('uncaughtException', (err: Error) => {
    logger.error('Uncaught Exception:', err);
    process.exit(1);
  });
}

bootstrap();
