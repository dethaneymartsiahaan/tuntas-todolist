import { AppError } from '../utils/AppError.js';

export function notFound(req, _res, next) {
  next(AppError.notFound(`Rute ${req.method} ${req.originalUrl} tidak ditemukan`));
}
