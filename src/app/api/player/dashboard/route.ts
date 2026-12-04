import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Player } from '@/models/Player';
import { Academy } from '@/models/Academy';
import { Attendance } from '@/models/Attendance';
import { Session } from '@/models/Session';
import { MatchPerformance } from '@/models/MatchPerformance';
import { Match } from '@/models/Match';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { computePlayersStats } from '@/services/eligibility.service';

export async function GET() {
  try {
    const authUser = await requireRole(['Player']);
    await connectToDatabase();

    // Always derive player strictly from authenticated userId — never trust client params
    const playerDoc = await Player.findOne({
      userId: authUser.userId,
      academyId: authUser.academyId,
    });

    if (!playerDoc) {
      throw new HttpError(
        404,
        'No player profile is linked to your account yet. Contact your coach.'
      );
    }

    const [stats] = await computePlayersStats(authUser.academyId, [playerDoc]);
    const academy = await Academy.findById(authUser.academyId).select('name location').lean();

    // Personal attendance history (closed sessions)
    const attendanceDocs = await Attendance.find({
      academyId: authUser.academyId,
      playerId: playerDoc._id,
    }).lean();

    const sessionIds = attendanceDocs.map((a) => a.sessionId);
    const sessions = await Session.find({
      _id: { $in: sessionIds },
      status: 'Closed',
    })
      .sort({ date: -1 })
      .lean();

    const sessionMap = new Map(sessions.map((s) => [s._id.toString(), s]));
    const attendanceHistory = attendanceDocs
      .map((a) => {
        const s = sessionMap.get(a.sessionId.toString());
        if (!s) return null;
        return {
          sessionId: s._id.toString(),
          date: s.date,
          sport: s.sport,
          status: a.status,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Personal match history
    const perfDocs = await MatchPerformance.find({
      academyId: authUser.academyId,
      playerId: playerDoc._id,
    }).lean();

    const matchIds = perfDocs.map((p) => p.matchId);
    const matches = await Match.find({ _id: { $in: matchIds } }).lean();
    const matchMap = new Map(matches.map((m) => [m._id.toString(), m]));

    const matchHistory = perfDocs
      .map((p) => {
        const m = matchMap.get(p.matchId.toString());
        if (!m) return null;
        return {
          matchId: m._id.toString(),
          matchDate: m.matchDate,
          sport: m.sport,
          opponentName: m.opponentName,
          score: p.score,
          notes: p.notes ?? '',
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => new Date(b.matchDate).getTime() - new Date(a.matchDate).getTime());

    return NextResponse.json({
      academy: academy ?? { name: 'Apex Academy Pro', location: 'Dumka, Jharkhand' },
      player: stats,
      attendanceHistory,
      matchHistory,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
