'use server';

import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { createAdminCookie } from '@/lib/admin-cookie';
import { createServerSupabaseClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'admin@sunspice.co').trim().toLowerCase();
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || 'admin123').trim();

export async function loginAdmin(formData: FormData) {
  const email = (formData.get('email') as string)?.trim().toLowerCase() ?? '';
  const password = (formData.get('password') as string)?.trim() ?? '';

  // 1) Default admin: set cookie and redirect
  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    const cookie = createAdminCookie();
    const cookieStore = await cookies();
    cookieStore.set(cookie.name, cookie.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: cookie.maxAge,
      path: '/',
    });
    redirect('/admin/products');
  }

  // 2) Try Supabase login; if user has role=admin, allow admin access
  const supabase = await createServerSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError || !authData.user) {
    redirect('/admin/login?error=1');
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', authData.user.id)
    .single();

  if (profile?.role !== 'admin') {
    await supabase.auth.signOut();
    redirect('/admin/login?error=2');
  }

  redirect('/admin/products');
}
