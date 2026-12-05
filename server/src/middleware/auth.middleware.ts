import type { Request, Response, NextFunction } from 'express';
import {
  SESSION_COOKIE_NAME,
  verifySessionToken,
  type SessionPayload,
} from '../lib/session.js';
import type { UserRole } from '../models/User.js';

export interface AuthenticatedRequest extends Request {
  user?: SessionPayload;
}

export async function requireAuthMiddleware(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  const session = await verifySessionToken(token);
  if (!session) {
    return res.status(401).json({ error: 'Authentication required.' });
  }

  req.user = session;
  return next();
}

export function requireRoleMiddleware(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: 'You do not have permission to perform this action.' });
    }
    return next();
  };
}
