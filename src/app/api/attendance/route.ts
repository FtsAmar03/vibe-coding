import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db';
import { Attendance } from '@/models/Attendance';
import { requireRole, handleApiError, HttpError } from '@/lib/rbac';
import { attendanceBatchSchema } from '@/validators/attendance.schema';
import { saveSessionAttendance } from '@/services/session.service';
import { isValidObjectId } from '@/lib/utils';

export async function GET(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    const { searchParams } = new URL(request.url);
    const sessionId = searchParams.get('sessionId');

    if (!sessionId || !isValidObjectId(sessionId)) {
      throw new HttpError(400, 'Valid sessionId query parameter is required.');
    }

    await connectToDatabase();
    const records = await Attendance.find({
      academyId: coach.academyId,
      sessionId,
    }).lean();

    return NextResponse.json({ records });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const coach = await requireRole(['Coach']);
    const body = await request.json().catch(() => null);
    const parsed = attendanceBatchSchema.safeParse(body);
    if (!parsed.success) {
      throw new HttpError(400, parsed.error.issues[0]?.message ?? 'Invalid attendance payload.');
    }

    if (!isValidObjectId(parsed.data.sessionId)) {
      throw new HttpError(400, 'Invalid session ID.');
    }
    for (const rec of parsed.data.records) {
      if (!isValidObjectId(rec.playerId)) {
        throw new HttpError(400, 'Invalid player ID in attendance records.');
      }
    }

    await connectToDatabase();
    const result = await saveSessionAttendance(
      coach.academyId,
      parsed.data.sessionId,
      parsed.data.records
    );

    return NextResponse.json(result);
  } catch (error) {
    return handleApiError(error);
  }
}
