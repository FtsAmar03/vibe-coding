import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Session } from '@/models/Session';
import { Match } from '@/models/Match';
import { Attendance } from '@/models/Attendance';
import { requireRole, handleApiError } from '@/lib/rbac';
import { getAcademyPlayersWithStats } from '@/services/eligibility.service';
import { formatDate } from '@/lib/utils';

export async function GET() {
  try {
    const coach = await requireRole(['Coach']);
    await connectToDatabase();

    const [players, sessions, matches] = await Promise.all([
      getAcademyPlayersWithStats(coach.academyId),
      Session.find({ academyId: coach.academyId }).sort({ date: -1 }).lean(),
      Match.find({ academyId: coach.academyId }).sort({ matchDate: -1 }).lean(),
    ]);

    const readyPlayersCount = players.filter((p) => p.isReady).length;
    const notReadyPlayersCount = players.length - readyPlayersCount;
    const averageAttendance =
      players.length === 0
        ? 0
        : Math.round(
            players.reduce((sum, p) => sum + p.attendancePercentage, 0) / players.length
          );

    // Chart data: last 6 closed sessions attendance %
    const closedSessions = sessions.filter((s) => s.status === 'Closed').slice(0, 6).reverse();
    const chartData = await Promise.all(
      closedSessions.map(async (s) => {
        const records = await Attendance.find({ sessionId: s._id }).select('status').lean();
        const present = records.filter((r) => r.status === 'Present').length;
        const pct = records.length === 0 ? 0 : Math.round((present / records.length) * 100);
        return {
          label: `${formatDate(s.date)} (${s.sport})`,
          shortLabel: formatDate(s.date).slice(0, 6),
          sport: s.sport,
          percentage: pct,
        };
      })
    );

    const recentActivities = [
      ...sessions.slice(0, 4).map((s) => ({
        type: 'session' as const,
        title: `${s.sport} Session (${s.status})`,
        date: s.date,
      })),
      ...matches.slice(0, 4).map((m) => ({
        type: 'match' as const,
        title: `${m.sport} vs ${m.opponentName}`,
        date: m.matchDate,
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);

    return NextResponse.json({
      kpis: {
        totalPlayers: players.length,
        totalSessions: sessions.length,
        totalMatches: matches.length,
        averageAttendance,
        readyPlayers: readyPlayersCount,
        notReadyPlayers: notReadyPlayersCount,
      },
      chartData,
      recentActivities,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
