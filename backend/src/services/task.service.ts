import { Prisma, Role, TaskStatus, Priority } from '@prisma/client';
import prisma from '../prisma/client';
import { AppError } from '../utils/AppError';
import { buildPaginationMeta } from '../utils/response';
import type { CreateTaskInput, UpdateTaskInput, TaskQueryInput } from '../validators/schemas';

export class TaskService {
  /**
   * Get tasks with filtering, sorting, pagination, and search
   */
  async getTasks(
    userId: string,
    role: string,
    query: TaskQueryInput
  ) {
    const { page, limit, search, status, priority, sortBy, sortOrder, tags } = query;
    const skip = (page - 1) * limit;

    // Admins can see all tasks; users see only their own
    const ownerFilter: Prisma.TaskWhereInput =
      role === Role.ADMIN ? {} : { ownerId: userId };

    const where: Prisma.TaskWhereInput = {
      ...ownerFilter,
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { description: { contains: search, mode: 'insensitive' } },
        ],
      }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(tags && tags.length > 0 && { tags: { hasSome: tags } }),
    };

    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: this._buildOrderBy(sortBy, sortOrder),
        include: {
          owner: { select: { id: true, username: true, email: true, avatar: true } },
        },
      }),
      prisma.task.count({ where }),
    ]);

    return {
      tasks,
      meta: buildPaginationMeta(total, page, limit),
    };
  }

  /**
   * Get a single task by ID
   */
  async getTaskById(taskId: string, userId: string, role: string) {
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        owner: { select: { id: true, username: true, email: true, avatar: true } },
      },
    });

    if (!task) throw AppError.notFound('Task');
    this._checkOwnershipOrAdmin(task.ownerId, userId, role);

    return task;
  }

  /**
   * Create a new task
   */
  async createTask(input: CreateTaskInput, userId: string) {
    const task = await prisma.task.create({
      data: {
        ...input,
        dueDate: input.dueDate ? new Date(input.dueDate) : null,
        ownerId: userId,
      },
      include: {
        owner: { select: { id: true, username: true, email: true, avatar: true } },
      },
    });

    return task;
  }

  /**
   * Update an existing task
   */
  async updateTask(taskId: string, input: UpdateTaskInput, userId: string, role: string) {
    const existing = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existing) throw AppError.notFound('Task');
    this._checkOwnershipOrAdmin(existing.ownerId, userId, role);

    const task = await prisma.task.update({
      where: { id: taskId },
      data: {
        ...input,
        dueDate: input.dueDate !== undefined
          ? input.dueDate ? new Date(input.dueDate) : null
          : undefined,
      },
      include: {
        owner: { select: { id: true, username: true, email: true, avatar: true } },
      },
    });

    return task;
  }

  /**
   * Delete a task
   */
  async deleteTask(taskId: string, userId: string, role: string) {
    const existing = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existing) throw AppError.notFound('Task');
    this._checkOwnershipOrAdmin(existing.ownerId, userId, role);

    await prisma.task.delete({ where: { id: taskId } });
  }

  /**
   * Get task statistics for the current user
   */
  async getStats(userId: string, role: string) {
    const ownerFilter = role === Role.ADMIN ? {} : { ownerId: userId };

    const [total, byStatus, byPriority, overdue] = await Promise.all([
      prisma.task.count({ where: ownerFilter }),
      prisma.task.groupBy({
        by: ['status'],
        where: ownerFilter,
        _count: true,
      }),
      prisma.task.groupBy({
        by: ['priority'],
        where: ownerFilter,
        _count: true,
      }),
      prisma.task.count({
        where: {
          ...ownerFilter,
          dueDate: { lt: new Date() },
          status: { not: TaskStatus.DONE },
        },
      }),
    ]);

    const statusMap = Object.fromEntries(
      byStatus.map((s) => [s.status, s._count])
    );
    const priorityMap = Object.fromEntries(
      byPriority.map((p) => [p.priority, p._count])
    );

    return {
      total,
      todo: statusMap[TaskStatus.TODO] || 0,
      inProgress: statusMap[TaskStatus.IN_PROGRESS] || 0,
      done: statusMap[TaskStatus.DONE] || 0,
      overdue,
      byPriority: {
        low: priorityMap[Priority.LOW] || 0,
        medium: priorityMap[Priority.MEDIUM] || 0,
        high: priorityMap[Priority.HIGH] || 0,
        urgent: priorityMap[Priority.URGENT] || 0,
      },
    };
  }

  // ─── Private helpers ───────────────────────────────────────────────────────

  private _checkOwnershipOrAdmin(ownerId: string, userId: string, role: string): void {
    if (role !== Role.ADMIN && ownerId !== userId) {
      throw AppError.forbidden('You do not have permission to access this task');
    }
  }

  private _buildOrderBy(
    sortBy: string,
    sortOrder: string
  ): Prisma.TaskOrderByWithRelationInput {
    const order = sortOrder === 'asc' ? 'asc' : 'desc';

    if (sortBy === 'priority') {
      // Custom sort order for priority enum
      return { priority: order };
    }

    return { [sortBy]: order };
  }
}

export const taskService = new TaskService();
