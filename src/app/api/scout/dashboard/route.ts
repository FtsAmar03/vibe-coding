import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { requireRole, handleApiError } from '@/lib/rbac';
import { getAcademyPlayersWithStats } from '@/services/eligibility.service';

export async function GET(request: Request) {
  try {
    await requireRole(['Scout']);
    const scout = await requireRole(['Scout']);
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') ?? undefined;
    const sport = searchParams.get('sport') ?? undefined;

    // Strictly filter to ONLY Ready players on the server
    const allFiltered = await getAcademyPlayersWithStats(scout.academyId, { search, sport });
    const readyPlayers = allFiltered.filter((p) => p.isReady);

    // Also compute total ready breakdown across academy without search filter for KPIs
    const allAcademyPlayers = await getAcademyPlayersWithStats(scout.academyId);
    const allReady = allAcademyPlayers.filter((p) => p.isReady);
    const sportCounts: Record<string, number> = {};
    for (const p of allReady) {
      sportCounts[p.sport] = (sportCounts[p.sport] ?? 0) + 1;
    }

    return NextResponse.json({
      kpis: {
        totalReady: allReady.length,
        sportCounts,
      },
      readyPlayers,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
