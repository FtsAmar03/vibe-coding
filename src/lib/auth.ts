import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  getDashboardPathForRole,
  type SessionPayload,
} from '@/lib/session';

export {
  SESSION_COOKIE_NAME,
  signSessionToken,
  verifySessionToken,
  getDashboardPathForRole,
  type SessionPayload,
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getSessionFromCookies(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
