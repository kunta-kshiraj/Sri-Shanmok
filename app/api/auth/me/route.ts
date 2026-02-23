import { NextResponse } from 'next/server';
import { getCurrentUser, getCurrentProfile } from '@/lib/auth';

/**
 * GET /api/auth/me — returns current user and role (for Header and post-login redirect).
 * Uses server-side session (cookies) so role is reliable.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ user: null, role: null });
  }
  const profile = await getCurrentProfile();
  const role = profile?.role ?? 'user';
  return NextResponse.json({
    user: { id: user.id, email: user.email ?? undefined, phone: user.phone ?? undefined },
    role: role === 'admin' ? 'admin' : 'user',
  });
}
