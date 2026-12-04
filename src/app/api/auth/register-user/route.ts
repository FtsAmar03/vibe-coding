import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { User } from '@/models/User';
import { Player } from '@/models/Player';
import { hashPassword } from '@/lib/auth';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { registerUserSchema } from '@/validators/auth.schema';
import { isValidObjectId } from '@/lib/utils';

export async function POST(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    const body = await request.json().catch(() => null);
    const parsed = registerUserSchema.safeParse(body);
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

    return NextResponse.json(
      {
        user: {
          userId: createdUser._id.toString(),
          fullName: createdUser.fullName,
          email: createdUser.email,
          role: createdUser.role,
          academyId: createdUser.academyId.toString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
