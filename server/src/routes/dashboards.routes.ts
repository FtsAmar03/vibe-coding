import { Router } from 'express';
import { connectToDatabase } from '../config/db.js';
import { Academy } from '../models/Academy.js';
import { Player } from '../models/Player.js';
import { Session } from '../models/Session.js';
import { Match } from '../models/Match.js';
import { Attendance } from '../models/Attendance.js';
import { MatchPerformance } from '../models/MatchPerformance.js';
import { handleExpressError, HttpError } from '../lib/rbac.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import {
  computePlayersStats,
  getAcademyPlayersWithStats,
} from '../services/eligibility.service.js';
import { formatDate } from '../lib/utils.js';

export const dashboardsRouter = Router();

dashboardsRouter.get(
  '/coach/dashboard',
  requireAuthMiddleware,
  requireRoleMiddleware(['Coach']),
  async (req: AuthenticatedRequest, res) => {
    try {
      const coach = req.user!;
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

      return res.json({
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
      return handleExpressError(res, error);
    }
  }
);

dashboardsRouter.get(
  '/player/dashboard',
  requireAuthMiddleware,
  requireRoleMiddleware(['Player']),
  async (req: AuthenticatedRequest, res) => {
    try {
      const authUser = req.user!;
      await connectToDatabase();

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

      return res.json({
        academy: academy ?? { name: 'Apex Academy Pro', location: 'Dumka, Jharkhand' },
        player: stats,
        attendanceHistory,
        matchHistory,
      });
    } catch (error) {
      return handleExpressError(res, error);
    }
  }
);

dashboardsRouter.get(
  '/scout/dashboard',
  requireAuthMiddleware,
  requireRoleMiddleware(['Scout']),
  async (req: AuthenticatedRequest, res) => {
    try {
      const scout = req.user!;
      await connectToDatabase();

      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const sport = typeof req.query.sport === 'string' ? req.query.sport : undefined;

      const allFiltered = await getAcademyPlayersWithStats(scout.academyId, { search, sport });
      const readyPlayers = allFiltered.filter((p) => p.isReady);

      const allAcademyPlayers = await getAcademyPlayersWithStats(scout.academyId);
      const allReady = allAcademyPlayers.filter((p) => p.isReady);
      const sportCounts: Record<string, number> = {};
      for (const p of allReady) {
        sportCounts[p.sport] = (sportCounts[p.sport] ?? 0) + 1;
      }

      return res.json({
        kpis: {
          totalReady: allReady.length,
          sportCounts,
        },
        readyPlayers,
      });
    } catch (error) {
      return handleExpressError(res, error);
    }
  }
);

dashboardsRouter.get(
  '/scout/players',
  requireAuthMiddleware,
  requireRoleMiddleware(['Scout']),
  async (req: AuthenticatedRequest, res) => {
    try {
      const scout = req.user!;
      await connectToDatabase();

      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const sport = typeof req.query.sport === 'string' ? req.query.sport : undefined;

      const allFiltered = await getAcademyPlayersWithStats(scout.academyId, { search, sport });
      const readyPlayers = allFiltered.filter((p) => p.isReady);

      return res.json({ readyPlayers });
    } catch (error) {
      return handleExpressError(res, error);
    }
  }
);
