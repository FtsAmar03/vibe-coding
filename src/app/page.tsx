import { redirect } from 'next/navigation';
import { getSessionFromCookies, getDashboardPathForRole } from '@/lib/auth';

export default async function HomePage() {
  const session = await getSessionFromCookies();
  if (!session) {
    redirect('/login');
  }
  redirect(getDashboardPathForRole(session.role));
}
