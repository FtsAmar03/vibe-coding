import type { Response } from 'express';

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function handleExpressError(res: Response, error: unknown): Response {
  if (error instanceof HttpError) {
    return res
      .status(error.status)
      .json({ error: error.message, ...(error.details ? { details: error.details } : {}) });
  }

  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  ) {
    return res.status(409).json({ error: 'A duplicate record already exists.' });
  }

  console.error('[API Error]', error);
  const message =
    error instanceof Error && error.message.includes('MONGODB_URI')
      ? 'Database is not configured. Please set MONGODB_URI.'
      : 'An unexpected server error occurred.';
  return res.status(500).json({ error: message });
}
