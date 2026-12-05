import { Router } from 'express';
import { connectToDatabase } from '../config/db.js';
import { Attendance } from '../models/Attendance.js';
import { handleExpressError, HttpError } from '../lib/rbac.js';
import {
  requireAuthMiddleware,
  requireRoleMiddleware,
  type AuthenticatedRequest,
} from '../middleware/auth.middleware.js';
import { attendanceBatchSchema } from '../validators/attendance.schema.js';
import { saveSessionAttendance } from '../services/session.service.js';
import { isValidObjectId } from '../lib/utils.js';

export const attendanceRouter = Router();

attendanceRouter.use(requireAuthMiddleware, requireRoleMiddleware(['Coach']));

attendanceRouter.get('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const sessionId = typeof req.query.sessionId === 'string' ? req.query.sessionId : '';
    if (!sessionId || !isValidObjectId(sessionId)) {
      throw new HttpError(400, 'Valid sessionId query parameter is required.');
    }

    await connectToDatabase();
    const records = await Attendance.find({
      academyId: coach.academyId,
      sessionId,
    }).lean();

    return res.json({ records });
  } catch (error) {
    return handleExpressError(res, error);
  }
});

attendanceRouter.post('/', async (req: AuthenticatedRequest, res) => {
  try {
    const coach = req.user!;
    const parsed = attendanceBatchSchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid attendance payload.');
    }

    if (!isValidObjectId(parsed.data.sessionId)) {
      throw new HttpError(400, 'Invalid session ID.');
    }
    for (const rec of parsed.data.records) {
      if (!isValidObjectId(rec.playerId)) {
        throw new HttpError(400, 'Invalid player ID in attendance records.');
      }
    }

    await connectToDatabase();
    const result = await saveSessionAttendance(
      coach.academyId,
      parsed.data.sessionId,
      parsed.data.records
    );

    return res.json(result);
  } catch (error) {
    return handleExpressError(res, error);
  }
});
