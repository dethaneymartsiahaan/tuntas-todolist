import { z } from 'zod';
import { AppError } from '../utils/AppError.js';

function formatZodError(error, fallbackMessage) {
  const details = error.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  return details.length > 0 ? { message: fallbackMessage, details } : { message: fallbackMessage, details: [] };
}

export function validate(schemas = {}) {
  return (req, _res, next) => {
    try {
      for (const key of ['params', 'query', 'body']) {
        const schema = schemas[key];
        if (!schema) continue;
        const result = schema.safeParse(req[key] ?? {});
        if (!result.success) {
          const status = key === 'query' || key === 'params' ? 400 : 422;
          const code = status === 400 ? 'BAD_REQUEST' : 'VALIDATION_ERROR';
          const fallback = status === 400 ? 'Parameter permintaan tidak valid' : 'Data tidak valid';
          const { message, details } = formatZodError(result.error, fallback);
          return next(new AppError(status, code, message, details));
        }
        // Express 5 exposes req.query as a getter; define the validated value explicitly.
        Object.defineProperty(req, key, {
          value: result.data,
          configurable: true,
          enumerable: true,
          writable: true,
        });
      }
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function zodStrictObject(shape) {
  return z.object(shape).strict();
}
