import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { requireRole, handleApiError } from '@/lib/rbac';
import { getAcademyPlayersWithStats } from '@/services/eligibility.service';

export async function GET(request: Request) {
  try {
    const scout = await requireRole(['Scout']);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') ?? undefined;
    const sport = searchParams.get('sport') ?? undefined;

    const allFiltered = await getAcademyPlayersWithStats(scout.academyId, { search, sport });
    const readyPlayers = allFiltered.filter((p) => p.isReady);

    return NextResponse.json({ readyPlayers });
  } catch (error) {
    return handleApiError(error);
  }
}
