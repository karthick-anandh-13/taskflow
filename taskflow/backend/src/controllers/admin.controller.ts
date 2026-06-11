import { Request, Response, NextFunction } from 'express';
import { adminService } from '../services/admin.service';
import { sendSuccess } from '../utils/response';

export class AdminController {
  async getUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await adminService.getAllUsers();
      sendSuccess(res, users);
    } catch (err) {
      next(err);
    }
  }

  async toggleUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await adminService.toggleUserStatus(req.params.id, req.user!.userId);
      sendSuccess(res, user, `User ${user.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      next(err);
    }
  }

  async getSystemStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await adminService.getSystemStats();
      sendSuccess(res, stats);
    } catch (err) {
      next(err);
    }
  }
}

export const adminController = new AdminController();
