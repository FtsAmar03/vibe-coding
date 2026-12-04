import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Match } from '@/models/Match';
import { MatchPerformance } from '@/models/MatchPerformance';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { createMatchSchema } from '@/validators/match.schema';
import { createAcademyMatch } from '@/services/match.service';
import { isValidObjectId } from '@/lib/utils';

export async function GET(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const sport = searchParams.get('sport');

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

    return NextResponse.json({ matches: enriched });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    const body = await request.json().catch(() => null);
    const parsed = createMatchSchema.safeParse(body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid match input.');
    }

    if (!isValidObjectId(parsed.data.relatedSessionId)) {
      throw new HttpError(400, 'Invalid related session ID.');
    }

    await connectToDatabase();
    const match = await createAcademyMatch(coach.academyId, parsed.data);

    return NextResponse.json({ match }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
