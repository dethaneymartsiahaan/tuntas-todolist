import { Router } from 'express';
import { getTodayStats } from '../controllers/statsController.js';
import { validate } from '../middlewares/validate.js';
import { statsTodayQuerySchema } from '../validators/task.schema.js';
import { requireAuth } from '../middlewares/auth.js';

export const statsRouter = Router();

statsRouter.use(requireAuth);
statsRouter.get('/today', validate({ query: statsTodayQuerySchema }), getTodayStats);
