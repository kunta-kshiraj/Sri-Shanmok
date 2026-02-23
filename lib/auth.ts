import type { NextRequest } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { verifyAdminCookie, getAdminCookieName } from '@/lib/admin-cookie';
import type { Profile } from '@/types/database';

export async function getCurrentUser() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  return profile as Profile | null;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return user;
}

export async function requireAdmin() {
  const profile = await getCurrentProfile();
  if (!profile || profile.role !== 'admin') {
    throw new Response(JSON.stringify({ error: 'Forbidden - Admin only' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return profile;
}

/** Use in admin API routes: allow either cookie-based admin or Supabase admin. */
export async function requireAdminOrCookie(request: NextRequest) {
  const cookieValue = request.cookies.get(getAdminCookieName())?.value;
  if (verifyAdminCookie(cookieValue)) return;
  await requireAdmin();
}
