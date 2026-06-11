import { Router } from 'express';
import { taskController } from '../controllers/task.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  taskQuerySchema,
} from '../validators/schemas';

const router = Router();

// All task routes require authentication
router.use(authenticate);

router.get('/stats', taskController.getStats.bind(taskController));
router.get('/', validate(taskQuerySchema), taskController.getTasks.bind(taskController));
router.get('/:id', validate(taskIdSchema), taskController.getTask.bind(taskController));
router.post('/', validate(createTaskSchema), taskController.createTask.bind(taskController));
router.put('/:id', validate(updateTaskSchema), taskController.updateTask.bind(taskController));
router.patch('/:id', validate(updateTaskSchema), taskController.updateTask.bind(taskController));
router.delete('/:id', validate(taskIdSchema), taskController.deleteTask.bind(taskController));

export default router;
