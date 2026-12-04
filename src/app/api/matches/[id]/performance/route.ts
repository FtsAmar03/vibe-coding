import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { matchPerformanceBatchSchema } from '@/validators/match.schema';
import {
  getEligiblePlayersForMatch,
  saveMatchPerformances,
} from '@/services/match.service';
import { isValidObjectId } from '@/lib/utils';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(['Coach']);
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid match ID.');
    }

    await connectToDatabase();
    const data = await getEligiblePlayersForMatch(coach.academyId, id);

    return NextResponse.json({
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
    return handleApiError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(['Coach']);
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid match ID.');
    }

    const body = await request.json().catch(() => null);
    const parsed = matchPerformanceBatchSchema.safeParse(body);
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

    return NextResponse.json({ performances });
  } catch (error) {
    return handleApiError(error);
  }
}
