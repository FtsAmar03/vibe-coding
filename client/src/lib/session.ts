import { jwtVerify } from 'jose';

export type UserRole = 'Coach' | 'Player' | 'Scout';
export const SESSION_COOKIE_NAME = 'sams_session';

export interface SessionPayload {
  userId: string;
  role: UserRole;
  academyId: string;
  playerId?: string | null;
  fullName: string;
  email: string;
}

function getAuthSecret(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET environment variable must be set (at least 16 characters).');
  }
  return new TextEncoder().encode(secret);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getAuthSecret());
    if (
      typeof payload.userId !== 'string' ||
      typeof payload.role !== 'string' ||
      typeof payload.academyId !== 'string' ||
      typeof payload.fullName !== 'string'
    ) {
      return null;
    }
    return {
      userId: payload.userId,
      role: payload.role as UserRole,
      academyId: payload.academyId,
      playerId: typeof payload.playerId === 'string' ? payload.playerId : null,
      fullName: payload.fullName,
      email: typeof payload.email === 'string' ? payload.email : '',
    };
  } catch {
    return null;
  }
}

export function getDashboardPathForRole(role: UserRole): string {
  switch (role) {
    case 'Coach':
      return '/coach/dashboard';
    case 'Player':
      return '/player/dashboard';
    case 'Scout':
      return '/scout/dashboard';
  }
}
