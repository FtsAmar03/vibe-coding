import { NextResponse } from 'next/server';
import { requireAuth, handleApiError } from '@/lib/rbac';

export async function GET() {
  try {
    const user = await requireAuth();
    return NextResponse.json({ user });
  } catch (error) {
    return handleApiError(error);
  }
}
