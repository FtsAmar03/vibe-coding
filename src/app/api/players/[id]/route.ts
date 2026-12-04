import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Player } from '@/models/Player';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { updatePlayerSchema } from '@/validators/player.schema';
import { computePlayersStats } from '@/services/eligibility.service';
import { isValidObjectId } from '@/lib/utils';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(['Coach']);
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid player ID.');
    }

    await connectToDatabase();
    const doc = await Player.findOne({ _id: id, academyId: coach.academyId });
    if (!doc) {
      throw new HttpError(404, 'Player not found in your academy.');
    }

    const [player] = await computePlayersStats(coach.academyId, [doc]);
    return NextResponse.json({ player });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(['Coach']);
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid player ID.');
    }

    const body = await request.json().catch(() => null);
    const parsed = updatePlayerSchema.safeParse(body);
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
    return NextResponse.json({ player });
  } catch (error) {
    return handleApiError(error);
  }
}
