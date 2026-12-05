import { Router } from 'express';
import { connectToDatabase } from '../config/db.js';
import { User } from '../models/User.js';
import { Player } from '../models/Player.js';
import {
  hashPassword,
  verifyPassword,
  signSessionToken,
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  getDashboardPathForRole,
} from '../lib/auth.js';
import { handleExpressError, HttpError } from '../lib/rbac.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { loginSchema, registerUserSchema } from '../validators/auth.schema.js';
import { isValidObjectId } from '../lib/utils.js';

export const authRouter = Router();

authRouter.post('/login', async (req, res) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid login input.');
    }

    await connectToDatabase();

    const user = await User.findOne({ email: parsed.data.email.toLowerCase() }).select(
      '+passwordHash'
    );

    if (!user || !user.isActive) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const passwordMatches = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!passwordMatches) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    let playerId: string | null = null;
    if (user.role === 'Player') {
      const player = await Player.findOne({
        userId: user._id,
        academyId: user.academyId,
      }).select('_id');
      playerId = player ? player._id.toString() : null;
    }

    const sessionPayload = {
      userId: user._id.toString(),
      role: user.role,
      academyId: user.academyId.toString(),
      playerId,
      fullName: user.fullName,
      email: user.email,
    };

    const token = await signSessionToken(sessionPayload);

    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: SESSION_MAX_AGE_SECONDS * 1000,
    });

    return res.json({
      user: sessionPayload,
      redirectTo: getDashboardPathForRole(user.role),
    });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.cookie(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res.json({ ok: true });
});

authRouter.get('/me', requireAuthMiddleware, (req: AuthenticatedRequest, res) => {
  return res.json({ user: req.user });
});

authRouter.post(
  '/register-user',
  requireAuthMiddleware,
  requireRoleMiddleware(['Coach']),
  async (req: AuthenticatedRequest, res) => {
    try {
      const coach = req.user!;
      const parsed = registerUserSchema.safeParse(req.body);
      if (!parsed.success) {
        throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid account data.');
      }

      await connectToDatabase();

      const existing = await User.findOne({ email: parsed.data.email.toLowerCase() });
      if (existing) {
        throw new HttpError(409, 'An account with this email already exists.');
      }

      if (parsed.data.role === 'Player' && parsed.data.playerId) {
        if (!isValidObjectId(parsed.data.playerId)) {
          throw new HttpError(400, 'Invalid player ID.');
        }
        const player = await Player.findOne({
          _id: parsed.data.playerId,
          academyId: coach.academyId,
        });
        if (!player) {
          throw new HttpError(404, 'Player not found in your academy.');
        }
        if (player.userId) {
          throw new HttpError(409, 'This player already has a linked login account.');
        }
      }

      const passwordHash = await hashPassword(parsed.data.password);
      const createdUser = await User.create({
        academyId: coach.academyId,
        fullName: parsed.data.fullName,
        email: parsed.data.email.toLowerCase(),
        passwordHash,
        role: parsed.data.role,
      });

      if (parsed.data.role === 'Player' && parsed.data.playerId) {
        await Player.findByIdAndUpdate(parsed.data.playerId, { userId: createdUser._id });
      }

      return res.status(201).json({
        user: {
          userId: createdUser._id.toString(),
          fullName: createdUser.fullName,
          email: createdUser.email,
          role: createdUser.role,
          academyId: createdUser.academyId.toString(),
        },
      });
    } catch (error) {
      return handleExpressError(res, error);
    }
  }
);
