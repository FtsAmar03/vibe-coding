import { NextResponse, type NextRequest } from 'next/server';
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  getDashboardPathForRole,
} from '@/lib/session';

const ROLE_PREFIX_MAP: Record<string, string> = {
  '/coach': 'Coach',
  '/player': 'Player',
  '/scout': 'Scout',
};

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Redirect authenticated users away from /login
  if (pathname === '/login') {
    if (session) {
      return NextResponse.redirect(new URL(getDashboardPathForRole(session.role), request.url));
    }
    return NextResponse.next();
  }

  // Check protected role prefixes
  const matchedPrefix = Object.keys(ROLE_PREFIX_MAP).find(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (matchedPrefix) {
    if (!session) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
    const expectedRole = ROLE_PREFIX_MAP[matchedPrefix];
    if (session.role !== expectedRole) {
      return NextResponse.redirect(new URL(getDashboardPathForRole(session.role), request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/login', '/coach/:path*', '/player/:path*', '/scout/:path*'],
};
