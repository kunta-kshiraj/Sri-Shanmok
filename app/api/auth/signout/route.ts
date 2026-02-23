import { createServerSupabaseClient } from '@/lib/supabase/server';
import { NextRequest, NextResponse } from 'next/server';
import { getAdminCookieName } from '@/lib/admin-cookie';

export async function POST(request: NextRequest) {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  const url = request.nextUrl.clone();
  url.pathname = url.pathname.startsWith('/admin') ? '/admin/login' : '/';
  url.search = '';
  const res = NextResponse.redirect(url, 302);
  res.cookies.set(getAdminCookieName(), '', { maxAge: 0, path: '/' });
  return res;
}
