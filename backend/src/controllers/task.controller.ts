import { Request, Response, NextFunction } from 'express';
import { taskService } from '../services/task.service';
import { sendSuccess, sendCreated } from '../utils/response';
import { SocketEvent } from '../types/socket';
import { getIO } from '../socket/socketServer';

export class TaskController {
  async getTasks(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { tasks, meta } = await taskService.getTasks(
        req.user!.userId,
        req.user!.role,
        req.query as any
      );
      sendSuccess(res, tasks, 'Tasks retrieved', 200, meta);
    } catch (err) {
      next(err);
    }
  }

  async getTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.getTaskById(
        req.params.id,
        req.user!.userId,
        req.user!.role
      );
      sendSuccess(res, task);
    } catch (err) {
      next(err);
    }
  }

  async createTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.createTask(req.body, req.user!.userId);

      // Broadcast to all connected clients
      getIO().emit(SocketEvent.TASK_CREATED, { task, userId: req.user!.userId });

      sendCreated(res, task, 'Task created successfully');
    } catch (err) {
      next(err);
    }
  }

  async updateTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const task = await taskService.updateTask(
        req.params.id,
        req.body,
        req.user!.userId,
        req.user!.role
      );

      // Broadcast update
      const event = req.body.status
        ? SocketEvent.TASK_STATUS_CHANGED
        : SocketEvent.TASK_UPDATED;
      getIO().emit(event, { task, userId: req.user!.userId });

      sendSuccess(res, task, 'Task updated successfully');
    } catch (err) {
      next(err);
    }
  }

  async deleteTask(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await taskService.deleteTask(req.params.id, req.user!.userId, req.user!.role);

      // Broadcast deletion
      getIO().emit(SocketEvent.TASK_DELETED, {
        taskId: req.params.id,
        userId: req.user!.userId,
      });

      sendSuccess(res, null, 'Task deleted successfully');
    } catch (err) {
      next(err);
    }
  }

  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await taskService.getStats(req.user!.userId, req.user!.role);
      sendSuccess(res, stats);
    } catch (err) {
      next(err);
    }
  }
}

export const taskController = new TaskController();
