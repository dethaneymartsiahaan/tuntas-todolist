import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { statsRouter } from './stats.routes.js';
import { tasksRouter } from './tasks.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/stats', statsRouter);
apiRouter.use('/tasks', tasksRouter);
