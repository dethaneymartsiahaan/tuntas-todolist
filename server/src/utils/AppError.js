export class AppError extends Error {
  constructor(status, code, message, details = []) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.details = details;
  }

  static badRequest(message = 'Permintaan tidak valid', details = []) {
    return new AppError(400, 'BAD_REQUEST', message, details);
  }

  static notFound(message = 'Data tidak ditemukan') {
    return new AppError(404, 'NOT_FOUND', message);
  }

  static validation(message = 'Data tidak valid', details = []) {
    return new AppError(422, 'VALIDATION_ERROR', message, details);
  }

  static payloadTooLarge(message = 'Ukuran data terlalu besar') {
    return new AppError(413, 'PAYLOAD_TOO_LARGE', message);
  }
}
