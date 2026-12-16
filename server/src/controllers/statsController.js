import { statsService } from '../services/statsService.js';

export async function getTodayStats(req, res) {
  const stats = await statsService.getToday(req.query.date);
  res.status(200).json({ data: stats });
}
