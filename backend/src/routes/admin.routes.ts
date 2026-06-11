import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { userIdSchema } from '../validators/schemas';
import { Role } from '@prisma/client';

const router = Router();

// All admin routes require authentication + ADMIN role
router.use(authenticate, authorize(Role.ADMIN));

router.get('/users', adminController.getUsers.bind(adminController));
router.patch('/users/:id/toggle', validate(userIdSchema), adminController.toggleUser.bind(adminController));
router.get('/stats', adminController.getSystemStats.bind(adminController));

export default router;
