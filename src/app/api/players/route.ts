import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Player } from '@/models/Player';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { createPlayerSchema } from '@/validators/player.schema';
import { getAcademyPlayersWithStats, computePlayersStats } from '@/services/eligibility.service';
import { isValidObjectId } from '@/lib/utils';

export async function GET(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') ?? undefined;
    const sport = searchParams.get('sport') ?? undefined;

    const players = await getAcademyPlayersWithStats(coach.academyId, { search, sport });
    return NextResponse.json({ players });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    const body = await request.json().catch(() => null);
    const parsed = createPlayerSchema.safeParse(body);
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
    return NextResponse.json({ player }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
