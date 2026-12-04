import { NextResponse } from 'next/server';
import { getSessionFromCookies, type SessionPayload } from '@/lib/auth';
import type { UserRole } from '@/models/User';

export class HttpError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSessionFromCookies();
  if (!session) {
    throw new HttpError(401, 'Authentication required.');
  }
  return session;
}

export async function requireRole(allowedRoles: UserRole[]): Promise<SessionPayload> {
  const session = await requireAuth();
  if (!allowedRoles.includes(session.role)) {
    throw new HttpError(403, 'You do not have permission to perform this action.');
  }
  return session;
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json(
      { error: error.message, ...(error.details ? { details: error.details } : {}) },
      { status: error.status }
    );
  }

  // MongoDB duplicate key error
  if (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: number }).code === 11000
  ) {
    return NextResponse.json(
      { error: 'A duplicate record already exists.' },
      { status: 409 }
    );
  }

  console.error('[API Error]', error);
  const message =
    error instanceof Error && error.message.includes('MONGODB_URI')
      ? 'Database is not configured. Please set MONGODB_URI.'
      : 'An unexpected server error occurred.';
  return NextResponse.json({ error: message }, { status: 500 });
}
