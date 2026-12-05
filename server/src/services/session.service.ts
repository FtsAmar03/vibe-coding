import { Types } from 'mongoose';
import { Session, type ISession } from '../models/Session.js';
import { Player } from '../models/Player.js';
import { Attendance } from '../models/Attendance.js';
import { HttpError } from '../lib/rbac.js';
import { normalizeUtcDate } from '../lib/utils.js';

export async function createAcademySession(
  academyId: string,
  dateStr: string,
  sport: string
): Promise<ISession> {
  const normalizedDate = normalizeUtcDate(dateStr);
  const existing = await Session.findOne({
    academyId,
    date: normalizedDate,
    sport: sport.trim(),
  });
  if (existing) {
    throw new HttpError(409, 'A session for this date and sport already exists in your academy.');
  }

  return Session.create({
    academyId,
    date: normalizedDate,
    sport: sport.trim(),
    status: 'Open',
  });
}

export async function saveSessionAttendance(
  academyId: string,
  sessionId: string,
  records: { playerId: string; status: 'Present' | 'Absent' }[]
): Promise<{ savedCount: number }> {
  const session = await Session.findOne({ _id: sessionId, academyId });
  if (!session) {
    throw new HttpError(404, 'Session not found in your academy.');
  }
  if (session.status === 'Closed') {
    throw new HttpError(409, 'This session is closed and attendance is locked.');
  }

  const uniquePlayerIds = Array.from(new Set(records.map((r) => r.playerId)));
  if (uniquePlayerIds.length !== records.length) {
    throw new HttpError(400, 'Duplicate player entries found in attendance submission.');
  }

  const players = await Player.find({
    _id: { $in: uniquePlayerIds },
    academyId,
  })
    .select('_id sport')
    .lean();

  if (players.length !== uniquePlayerIds.length) {
    throw new HttpError(400, 'One or more players do not belong to your academy.');
  }

  const invalidSportPlayer = players.find(
    (p) => p.sport.toLowerCase() !== session.sport.toLowerCase()
  );
  if (invalidSportPlayer) {
    throw new HttpError(
      400,
      `All players in this session must belong to the ${session.sport} roster.`
    );
  }

  const ops = records.map((rec) => ({
    updateOne: {
      filter: {
        sessionId: new Types.ObjectId(sessionId),
        playerId: new Types.ObjectId(rec.playerId),
      },
      update: {
        $set: {
          academyId: new Types.ObjectId(academyId),
          status: rec.status,
        },
      },
      upsert: true,
    },
  }));

  await Attendance.bulkWrite(ops);
  return { savedCount: records.length };
}

export async function closeAcademySession(
  academyId: string,
  sessionId: string
): Promise<ISession> {
  const session = await Session.findOne({ _id: sessionId, academyId });
  if (!session) {
    throw new HttpError(404, 'Session not found in your academy.');
  }
  if (session.status === 'Closed') {
    throw new HttpError(409, 'This session is already closed.');
  }

  const sportPlayers = await Player.find({
    academyId,
    sport: session.sport,
  })
    .select('_id')
    .lean();

  if (sportPlayers.length === 0) {
    throw new HttpError(
      400,
      `Cannot close session: no players are registered for ${session.sport}.`
    );
  }

  const attendanceRecords = await Attendance.find({
    academyId,
    sessionId: session._id,
  })
    .select('playerId')
    .lean();

  const markedSet = new Set(attendanceRecords.map((a) => a.playerId.toString()));
  const unmarkedCount = sportPlayers.filter((p) => !markedSet.has(p._id.toString())).length;

  if (unmarkedCount > 0) {
    throw new HttpError(
      400,
      `Mark attendance (Present or Absent) for all ${sportPlayers.length} ${session.sport} players before closing (${unmarkedCount} unmarked).`
    );
  }

  session.status = 'Closed';
  session.closedAt = new Date();
  await session.save();
  return session;
}
