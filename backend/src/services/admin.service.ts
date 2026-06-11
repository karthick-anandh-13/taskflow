import prisma from '../prisma/client';
import { AppError } from '../utils/AppError';

export class AdminService {
  async getAllUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        isActive: true,
        createdAt: true,
        _count: { select: { tasks: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async toggleUserStatus(userId: string, requesterId: string) {
    if (userId === requesterId) {
      throw AppError.badRequest('Cannot deactivate your own account');
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw AppError.notFound('User');

    return prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
      select: { id: true, email: true, isActive: true },
    });
  }

  async getSystemStats() {
    const [users, tasks, activeUsers] = await Promise.all([
      prisma.user.count(),
      prisma.task.count(),
      prisma.user.count({ where: { isActive: true } }),
    ]);
    return { users, tasks, activeUsers };
  }
}

export const adminService = new AdminService();
