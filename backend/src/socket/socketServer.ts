import { Server as HTTPServer } from 'http';
import { Server as SocketServer, Socket } from 'socket.io';
import { authenticateSocket } from '../middleware/auth';
import { SocketEvent } from '../types/socket';
import { logger } from '../utils/logger';

let io: SocketServer;

/**
 * Initialize the Socket.IO server and attach it to the HTTP server.
 * Handles auth via JWT token passed in handshake auth.
 */
export function initSocketServer(httpServer: HTTPServer): SocketServer {
  io = new SocketServer(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // JWT middleware for socket connections
  io.use((socket: Socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) throw new Error('No token provided');

      const user = authenticateSocket(token);
      (socket as any).user = user;
      next();
    } catch (err: any) {
      logger.warn(`Socket auth failed: ${err.message}`);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket: Socket) => {
    const user = (socket as any).user;
    logger.info(`Socket connected: ${user?.email} (${socket.id})`);

    // Join a personal room so we can target this user specifically
    socket.join(`user:${user?.userId}`);

    // Broadcast user joined (for presence features)
    socket.broadcast.emit(SocketEvent.USER_JOINED, {
      userId: user?.userId,
      username: user?.email,
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${user?.email} — ${reason}`);
      socket.broadcast.emit(SocketEvent.USER_LEFT, { userId: user?.userId });
    });

    socket.on('error', (err) => {
      logger.error(`Socket error from ${user?.email}: ${err.message}`);
    });
  });

  logger.info('Socket.IO server initialized');
  return io;
}

/**
 * Get the Socket.IO server instance (must be called after initSocketServer)
 */
export function getIO(): SocketServer {
  if (!io) throw new Error('Socket.IO not initialized. Call initSocketServer first.');
  return io;
}
