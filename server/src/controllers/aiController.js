import { AppError } from '../utils/AppError.js';
import { chatWithTuntasAsisten } from '../services/aiService.js';

export async function postAiChat(req, res, next) {
  try {
    const { message, history } = req.body;
    const result = await chatWithTuntasAsisten({
      userId: req.user.id,
      message,
      history: history || [],
    });
    if (!result.ok) {
      throw new AppError(502, 'AI_UNAVAILABLE', result.message, []);
    }
    return res.status(200).json({ data: { reply: result.text } });
  } catch (error) {
    return next(error);
  }
}
