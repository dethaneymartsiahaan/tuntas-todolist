import { Router } from 'express';
import { getTodayStats } from '../controllers/statsController.js';
import { validate } from '../middlewares/validate.js';
import { statsTodayQuerySchema } from '../validators/task.schema.js';

export const statsRouter = Router();

statsRouter.get('/today', validate({ query: statsTodayQuerySchema }), getTodayStats);
