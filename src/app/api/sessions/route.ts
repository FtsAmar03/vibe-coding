import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Session } from '@/models/Session';
import { Attendance } from '@/models/Attendance';
import { Player } from '@/models/Player';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { createSessionSchema } from '@/validators/session.schema';
import { createAcademySession } from '@/services/session.service';

export async function GET(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const sport = searchParams.get('sport');
    const status = searchParams.get('status');

    const query: Record<string, unknown> = { academyId: coach.academyId };
    if (sport && sport !== 'All') query.sport = sport;
    if (status && status !== 'All') query.status = status;

    const sessions = await Session.find(query).sort({ date: -1, createdAt: -1 }).lean();

    const sessionIds = sessions.map((s) => s._id);
    const attendanceCounts = await Attendance.aggregate([
      { $match: { sessionId: { $in: sessionIds } } },
      {
        $group: {
          _id: { sessionId: '$sessionId', status: '$status' },
          count: { $sum: 1 },
        },
      },
    ]);

    const playersBySport = await Player.aggregate([
      { $match: { academyId: sessions[0]?.academyId ?? coach.academyId } },
      { $group: { _id: '$sport', count: { $sum: 1 } } },
    ]);
    const sportRosterCount = new Map(playersBySport.map((p) => [p._id, p.count]));

    const countMap = new Map<string, { present: number; absent: number }>();
    for (const row of attendanceCounts) {
      const sid = row._id.sessionId.toString();
      const entry = countMap.get(sid) ?? { present: 0, absent: 0 };
      if (row._id.status === 'Present') entry.present = row.count;
      if (row._id.status === 'Absent') entry.absent = row.count;
      countMap.set(sid, entry);
    }

    const enriched = sessions.map((s) => {
      const counts = countMap.get(s._id.toString()) ?? { present: 0, absent: 0 };
      return {
        ...s,
        _id: s._id.toString(),
        academyId: s.academyId.toString(),
        presentCount: counts.present,
        absentCount: counts.absent,
        rosterCount: sportRosterCount.get(s.sport) ?? 0,
      };
    });

    return NextResponse.json({ sessions: enriched });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    const body = await request.json().catch(() => null);
    const parsed = createSessionSchema.safeParse(body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid session input.');
    }

    await connectToDatabase();
    const session = await createAcademySession(
      coach.academyId,
      parsed.data.date,
      parsed.data.sport
    );

    return NextResponse.json({ session }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
