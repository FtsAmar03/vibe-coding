import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { closeAcademySession } from '@/services/session.service';
import { isValidObjectId } from '@/lib/utils';

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const coach = await requireRole(['Coach']);
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      throw new HttpError(400, 'Invalid session ID.');
    }

    await connectToDatabase();
    const session = await closeAcademySession(coach.academyId, id);

    return NextResponse.json({ session });
  } catch (error) {
    return handleApiError(error);
  }
}
