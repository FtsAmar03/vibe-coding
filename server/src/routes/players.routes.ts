import { Router } from 'express';
import { connectToDatabase } from '../config/db.js';
import { Player } from '../models/Player.js';
import { handleExpressError, HttpError } from '../lib/rbac.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { createPlayerSchema, updatePlayerSchema } from '../validators/player.schema.js';
import { getAcademyPlayersWithStats, computePlayersStats } from '../services/eligibility.service.js';
import { isValidObjectId } from '../lib/utils.js';

export const playersRouter = Router();

playersRouter.use(requireAuthMiddleware, requireRoleMiddleware(['Coach']));

playersRouter.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    await connectToDatabase();

    const search = typeof req.query.search === 'string' ? req.query.search : undefined;
    const sport = typeof req.query.sport === 'string' ? req.query.sport : undefined;

    const players = await getAcademyPlayersWithStats(coach.academyId, { search, sport });
    return res.json({ players });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

playersRouter.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const parsed = createPlayerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid player input.');
    }

    if (parsed.data.userId && !isValidObjectId(parsed.data.userId)) {
      throw new HttpError(400, 'Invalid user ID.');
    }

    await connectToDatabase();

    const created = await Player.create({
      academyId: coach.academyId,
      fullName: parsed.data.fullName,
      age: parsed.data.age,
      sport: parsed.data.sport,
      userId: parsed.data.userId || null,
    });

    const [player] = await computePlayersStats(coach.academyId, [created]);
    return res.status(201).json({ player });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

playersRouter.get('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid player ID.');
    }

    await connectToDatabase();
    const doc = await Player.findOne({ _id: id, academyId: coach.academyId });
    if (!doc) {
      throw new HttpError(404, 'Player not found in your academy.');
    }

    const [player] = await computePlayersStats(coach.academyId, [doc]);
    return res.json({ player });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

playersRouter.patch('/:id', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const id = String(req.params.id);
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid player ID.');
    }

    const parsed = updatePlayerSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid update input.');
    }

    await connectToDatabase();
    const updated = await Player.findOneAndUpdate(
      { _id: id, academyId: coach.academyId },
      { $set: parsed.data },
      { new: true, runValidators: true }
    );

    if (!updated) {
      throw new HttpError(404, 'Player not found in your academy.');
    }

    const [player] = await computePlayersStats(coach.academyId, [updated]);
    return res.json({ player });
  } catch (error) {
    return handleExpressError(res, error);
  }
});
