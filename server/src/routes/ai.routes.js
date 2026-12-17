import { Router } from 'express';
import { postAiChat } from '../controllers/aiController.js';
import { requireAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { aiChatSchema } from '../validators/ai.schema.js';

export const aiRouter = Router();

aiRouter.use(requireAuth);
aiRouter.post('/chat', validate({ body: aiChatSchema }), postAiChat);
