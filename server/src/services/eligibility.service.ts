import { Types } from 'mongoose';
import { Player, type IPlayer } from '../models/Player.js';
import { Session } from '../models/Session.js';
import { Attendance } from '../models/Attendance.js';
import { MatchPerformance } from '../models/MatchPerformance.js';

export interface PlayerComputedStats {
  playerId: string;
  fullName: string;
  age: number;
  sport: string;
  academyId: string;
  userId: string | null;
  presentSessions: number;
  totalClosedSessions: number;
  attendancePercentage: number;
  matchesPlayed: number;
  averageScore: number;
  isReady: boolean;
  createdAt: Date;
}

export async function computePlayersStats(
  academyId: string | Types.ObjectId,
  players: IPlayer[]
): Promise<PlayerComputedStats[]> {
  if (players.length === 0) return [];

  const academyObjectId =
    typeof academyId === 'string' ? new Types.ObjectId(academyId) : academyId;
  const playerIds = players.map((p) => p._id);

  const closedSessions = await Session.find({
    academyId: academyObjectId,
    status: 'Closed',
  })
    .select('_id sport')
    .lean();

  const closedSessionIdsBySport = new Map<string, Set<string>>();
  for (const s of closedSessions) {
    const key = s.sport.toLowerCase();
    if (!closedSessionIdsBySport.has(key)) {
      closedSessionIdsBySport.set(key, new Set());
    }
    closedSessionIdsBySport.get(key)!.add(s._id.toString());
  }

  const presentRecords = await Attendance.find({
    academyId: academyObjectId,
    playerId: { $in: playerIds },
    status: 'Present',
  })
    .select('playerId sessionId')
    .lean();

  const presentByPlayer = new Map<string, Set<string>>();
  for (const rec of presentRecords) {
    const pid = rec.playerId.toString();
    if (!presentByPlayer.has(pid)) {
      presentByPlayer.set(pid, new Set());
    }
    presentByPlayer.get(pid)!.add(rec.sessionId.toString());
  }

  const performances = await MatchPerformance.find({
    academyId: academyObjectId,
    playerId: { $in: playerIds },
  })
    .select('playerId score')
    .lean();

  const perfByPlayer = new Map<string, { count: number; totalScore: number }>();
  for (const perf of performances) {
    const pid = perf.playerId.toString();
    const existing = perfByPlayer.get(pid) ?? { count: 0, totalScore: 0 };
    existing.count += 1;
    existing.totalScore += perf.score;
    perfByPlayer.set(pid, existing);
  }

  return players.map((player) => {
    const pid = player._id.toString();
    const sportKey = player.sport.toLowerCase();
    const closedSet = closedSessionIdsBySport.get(sportKey) ?? new Set<string>();
    const totalClosedSessions = closedSet.size;

    const playerPresentSessions = presentByPlayer.get(pid) ?? new Set<string>();
    let presentSessions = 0;
    for (const sid of playerPresentSessions) {
      if (closedSet.has(sid)) {
        presentSessions += 1;
      }
    }

    const attendancePercentage =
      totalClosedSessions === 0
        ? 0
        : Math.round((presentSessions / totalClosedSessions) * 100);

    const perfStats = perfByPlayer.get(pid) ?? { count: 0, totalScore: 0 };
    const matchesPlayed = perfStats.count;
    const averageScore =
      matchesPlayed === 0 ? 0 : Math.round((perfStats.totalScore / matchesPlayed) * 10) / 10;

    const isReady = attendancePercentage >= 75 && matchesPlayed >= 2;

    return {
      playerId: pid,
      fullName: player.fullName,
      age: player.age,
      sport: player.sport,
      academyId: player.academyId.toString(),
      userId: player.userId ? player.userId.toString() : null,
      presentSessions,
      totalClosedSessions,
      attendancePercentage,
      matchesPlayed,
      averageScore,
      isReady,
      createdAt: player.createdAt,
    };
  });
}

export async function getAcademyPlayersWithStats(
  academyId: string | Types.ObjectId,
  filter?: { search?: string; sport?: string }
): Promise<PlayerComputedStats[]> {
  const query: Record<string, unknown> = { academyId };
  if (filter?.sport && filter.sport !== 'All') {
    query.sport = filter.sport;
  }
  if (filter?.search && filter.search.trim().length > 0) {
    query.fullName = { $regex: filter.search.trim(), $options: 'i' };
  }

  const players = await Player.find(query).sort({ fullName: 1 });
  return computePlayersStats(academyId, players);
}
