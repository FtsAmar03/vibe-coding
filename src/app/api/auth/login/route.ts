import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { User } from '@/models/User';
import { Player } from '@/models/Player';
import {
  verifyPassword,
  signSessionToken,
  SESSION_COOKIE_NAME,
  getDashboardPathForRole,
} from '@/lib/auth';
import { loginSchema } from '@/validators/auth.schema';
import { handleApiError, HttpError } from '@/lib/rbac';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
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

    const response = NextResponse.json({
      user: sessionPayload,
      redirectTo: getDashboardPathForRole(user.role),
    });

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
