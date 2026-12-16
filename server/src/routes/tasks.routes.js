import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/taskController.js';
import { validate } from '../middlewares/validate.js';
import {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdParamsSchema,
  updateTaskSchema,
} from '../validators/task.schema.js';

export const tasksRouter = Router();

tasksRouter.get('/', validate({ query: listTasksQuerySchema }), listTasks);
tasksRouter.get('/:id', validate({ params: taskIdParamsSchema }), getTask);
tasksRouter.post('/', validate({ body: createTaskSchema }), createTask);
tasksRouter.patch(
  '/:id',
  validate({ params: taskIdParamsSchema, body: updateTaskSchema }),
  updateTask,
);
tasksRouter.delete('/:id', validate({ params: taskIdParamsSchema }), deleteTask);
