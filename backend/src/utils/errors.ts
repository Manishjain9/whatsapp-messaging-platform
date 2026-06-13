export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public isOperational = true
  ) {
    super(message);
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export const createError = {
  badRequest: (message: string) => new AppError(400, message),
  unauthorized: (message = 'Unauthorized') => new AppError(401, message),
  forbidden: (message = 'Forbidden') => new AppError(403, message),
  notFound: (message = 'Resource not found') => new AppError(404, message),
  conflict: (message: string) => new AppError(409, message),
  unprocessable: (message: string) => new AppError(422, message),
  tooMany: (message = 'Too many requests') => new AppError(429, message),
  internal: (message = 'Internal server error') => new AppError(500, message),
  service: (message = 'Service unavailable') => new AppError(503, message),
};
