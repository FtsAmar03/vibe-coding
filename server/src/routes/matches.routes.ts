import { Router } from 'express';
import { connectToDatabase } from '../config/db.js';
import { Match } from '../models/Match.js';
import { MatchPerformance } from '../models/MatchPerformance.js';
import { handleExpressError, HttpError } from '../lib/rbac.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { createMatchSchema, matchPerformanceBatchSchema } from '../validators/match.schema.js';
import {
  createAcademyMatch,
  getEligiblePlayersForMatch,
  saveMatchPerformances,
} from '../services/match.service.js';
import { isValidObjectId } from '../lib/utils.js';

export const matchesRouter = Router();

matchesRouter.use(requireAuthMiddleware, requireRoleMiddleware(['Coach']));

matchesRouter.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    await connectToDatabase();

    const sport = typeof req.query.sport === 'string' ? req.query.sport : undefined;
    const query: Record<string, unknown> = { academyId: coach.academyId };
    if (sport && sport !== 'All') query.sport = sport;

    const matches = await Match.find(query).sort({ matchDate: -1, createdAt: -1 }).lean();
    const matchIds = matches.map((m) => m._id);

    const perfCounts = await MatchPerformance.aggregate([
      { $match: { matchId: { $in: matchIds } } },
      { $group: { _id: '$matchId', count: { $sum: 1 } } },
    ]);
    const countMap = new Map(perfCounts.map((p) => [p._id.toString(), p.count]));

    const enriched = matches.map((m) => ({
      ...m,
      _id: m._id.toString(),
      academyId: m.academyId.toString(),
      relatedSessionId: m.relatedSessionId.toString(),
      participantCount: countMap.get(m._id.toString()) ?? 0,
    }));

    return res.json({ matches: enriched });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

matchesRouter.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const parsed = createMatchSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid match input.');
    }

    if (!isValidObjectId(parsed.data.relatedSessionId)) {
      throw new HttpError(400, 'Invalid related session ID.');
    }

    await connectToDatabase();
    const match = await createAcademyMatch(coach.academyId, parsed.data);
    return res.status(201).json({ match });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

matchesRouter.get('/:id/performance', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid match ID.');
    }

    await connectToDatabase();
    const data = await getEligiblePlayersForMatch(coach.academyId, id);

    return res.json({
      match: {
        ...data.match.toObject(),
        _id: data.match._id.toString(),
        academyId: data.match.academyId.toString(),
        relatedSessionId: data.match.relatedSessionId.toString(),
      },
      eligiblePlayers: data.eligiblePlayers.map((p) => ({
        playerId: p._id.toString(),
        fullName: p.fullName,
        age: p.age,
        sport: p.sport,
      })),
      performances: data.performances.map((perf) => ({
        _id: perf._id.toString(),
        playerId: perf.playerId.toString(),
        score: perf.score,
        notes: perf.notes ?? '',
      })),
    });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

matchesRouter.post('/:id/performance', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid match ID.');
    }

    const parsed = matchPerformanceBatchSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid performance payload.');
    }

    for (const entry of parsed.data.entries) {
      if (!isValidObjectId(entry.playerId)) {
        throw new HttpError(400, 'Invalid player ID in performance entries.');
      }
    }

    await connectToDatabase();
    const performances = await saveMatchPerformances(
      coach.academyId,
      id,
      parsed.data.entries
    );

    return res.json({ performances });
  } catch (error) {
    return handleExpressError(res, error);
  }
});
