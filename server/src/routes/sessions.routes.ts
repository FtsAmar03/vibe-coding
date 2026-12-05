import { Router } from 'express';
import { connectToDatabase } from '../config/db.js';
import { Session } from '../models/Session.js';
import { Attendance } from '../models/Attendance.js';
import { Player } from '../models/Player.js';
import { handleExpressError, HttpError } from '../lib/rbac.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { createSessionSchema } from '../validators/session.schema.js';
import {
  createAcademySession,
  closeAcademySession,
} from '../services/session.service.js';
import { isValidObjectId } from '../lib/utils.js';

export const sessionsRouter = Router();

sessionsRouter.use(requireAuthMiddleware, requireRoleMiddleware(['Coach']));

sessionsRouter.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    await connectToDatabase();

    const sport = typeof req.query.sport === 'string' ? req.query.sport : undefined;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;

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

    return res.json({ sessions: enriched });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

sessionsRouter.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const parsed = createSessionSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid session input.');
    }

    await connectToDatabase();
    const session = await createAcademySession(
      coach.academyId,
      parsed.data.date,
      parsed.data.sport
    );

    return res.status(201).json({ session });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

sessionsRouter.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const id = String(req.params.id);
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

    const statusByPlayer = new Map(attendance.map((a) => [a.playerId.toString(), a.status]));

    const roster = players.map((p) => ({
      playerId: p._id.toString(),
      fullName: p.fullName,
      age: p.age,
      sport: p.sport,
      status: statusByPlayer.get(p._id.toString()) ?? null,
    }));

    return res.json({
      session: {
        ...session,
        _id: session._id.toString(),
        academyId: session.academyId.toString(),
      },
      roster,
    });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

sessionsRouter.post('/:id/close', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid session ID.');
    }

    await connectToDatabase();
    const session = await closeAcademySession(coach.academyId, id);

    return res.json({ session });
  } catch (error) {
    return handleExpressError(res, error);
  }
});
