import { AppError } from '../utils/AppError.js';
import { env } from '../config/env.js';

function zodDetails(error) {
  return error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details ?? [],
      },
    });
  }

  if (err?.name === 'ZodError') {
    return res.status(422).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Data tidak valid',
        details: zodDetails(err),
      },
    });
  }

  if (err?.type === 'entity.parse.failed' || (err instanceof SyntaxError && 'body' in err)) {
    return res.status(400).json({
      error: {
        code: 'BAD_REQUEST',
        message: 'Format JSON tidak valid',
        details: [],
      },
    });
  }

  if (err?.type === 'entity.too.large' || err?.status === 413) {
    return res.status(413).json({
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Ukuran data terlalu besar',
        details: [],
      },
    });
  }

  const status = Number.isInteger(err?.status) ? err.status : 500;
  const code = status === 429 ? 'RATE_LIMITED' : 'INTERNAL_ERROR';
  const message =
    status === 429
      ? 'Terlalu banyak permintaan. Coba lagi sebentar.'
      : 'Terjadi kesalahan pada server';

  if (env.NODE_ENV !== 'test') {
    console.error(err);
  }

  return res.status(status).json({
    error: {
      code,
      message,
      details: [],
    },
  });
}
