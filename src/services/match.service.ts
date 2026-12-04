import { Types } from 'mongoose';
import { Match, type IMatch } from '@/models/Match';
import { Session } from '@/models/Session';
import { Attendance } from '@/models/Attendance';
import { MatchPerformance } from '@/models/MatchPerformance';
import { Player } from '@/models/Player';
import { HttpError } from '@/lib/rbac';
import { normalizeUtcDate } from '@/lib/utils';

export async function createAcademyMatch(
  academyId: string,
  input: {
    relatedSessionId: string;
    matchDate: string;
    sport: string;
    opponentName: string;
  }
): Promise<IMatch> {
  const session = await Session.findOne({
    _id: input.relatedSessionId,
    academyId,
  });

  if (!session) {
    throw new HttpError(404, 'Related training session not found in your academy.');
  }

  if (session.status !== 'Closed') {
    throw new HttpError(
      400,
      'Match must reference a Closed training session with completed attendance.'
    );
  }

  if (session.sport.toLowerCase() !== input.sport.trim().toLowerCase()) {
    throw new HttpError(
      400,
      `Match sport (${input.sport}) must match the related session sport (${session.sport}).`
    );
  }

  const normalizedMatchDate = normalizeUtcDate(input.matchDate);
  if (normalizedMatchDate.getTime() !== session.date.getTime()) {
    throw new HttpError(
      400,
      'Match date must match the related closed session date.'
    );
  }

  return Match.create({
    academyId,
    relatedSessionId: session._id,
    matchDate: normalizedMatchDate,
    sport: session.sport,
    opponentName: input.opponentName.trim(),
  });
}

export async function getEligiblePlayersForMatch(academyId: string, matchId: string) {
  const match = await Match.findOne({ _id: matchId, academyId });
  if (!match) {
    throw new HttpError(404, 'Match not found in your academy.');
  }

  const presentAttendance = await Attendance.find({
    academyId,
    sessionId: match.relatedSessionId,
    status: 'Present',
  })
    .select('playerId')
    .lean();

  const presentIds = presentAttendance.map((a) => a.playerId);
  const eligiblePlayers = await Player.find({
    _id: { $in: presentIds },
    academyId,
  })
    .sort({ fullName: 1 })
    .lean();

  const performances = await MatchPerformance.find({
    academyId,
    matchId: match._id,
  }).lean();

  return { match, eligiblePlayers, performances };
}

export async function saveMatchPerformances(
  academyId: string,
  matchId: string,
  entries: { playerId: string; score: number; notes?: string }[]
) {
  const match = await Match.findOne({ _id: matchId, academyId });
  if (!match) {
    throw new HttpError(404, 'Match not found in your academy.');
  }

  const uniquePlayerIds = Array.from(new Set(entries.map((e) => e.playerId)));
  if (uniquePlayerIds.length !== entries.length) {
    throw new HttpError(400, 'Duplicate player entries found in match performance submission.');
  }

  // Strictly enforce: ONLY players marked Present in match.relatedSessionId can participate
  const presentRecords = await Attendance.find({
    academyId,
    sessionId: match.relatedSessionId,
    status: 'Present',
  })
    .select('playerId')
    .lean();

  const presentSet = new Set(presentRecords.map((r) => r.playerId.toString()));

  for (const entry of entries) {
    if (!presentSet.has(entry.playerId)) {
      throw new HttpError(
        400,
        'Only players marked Present in the related closed session can participate or receive match scores.'
      );
    }
  }

  const ops = entries.map((entry) => ({
    updateOne: {
      filter: {
        matchId: new Types.ObjectId(matchId),
        playerId: new Types.ObjectId(entry.playerId),
      },
      update: {
        $set: {
          academyId: new Types.ObjectId(academyId),
          score: entry.score,
          notes: entry.notes?.trim() ?? '',
        },
      },
      upsert: true,
    },
  }));

  await MatchPerformance.bulkWrite(ops);
  return MatchPerformance.find({ academyId, matchId }).lean();
}
