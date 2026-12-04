import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Session } from '@/models/Session';
import { Player } from '@/models/Player';
import { Attendance } from '@/models/Attendance';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { isValidObjectId } from '@/lib/utils';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(['Coach']);
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid session ID.');
    }

    await connectToDatabase();
    const session = await Session.findOne({ _id: id, academyId: coach.academyId }).lean();
    if (!session) {
      throw new HttpError(404, 'Session not found in your academy.');
    }

    const players = await Player.find({
      academyId: coach.academyId,
      sport: session.sport,
    })
      .sort({ fullName: 1 })
      .lean();

    const attendance = await Attendance.find({
      academyId: coach.academyId,
      sessionId: session._id,
    }).lean();

    const statusByPlayer = new Map(
      attendance.map((a) => [a.playerId.toString(), a.status])
    );

    const roster = players.map((p) => ({
      playerId: p._id.toString(),
      fullName: p.fullName,
      age: p.age,
      sport: p.sport,
      status: statusByPlayer.get(p._id.toString()) ?? null,
    }));

    return NextResponse.json({
      session: {
        ...session,
        _id: session._id.toString(),
        academyId: session.academyId.toString(),
      },
      roster,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
