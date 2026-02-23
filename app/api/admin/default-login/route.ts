import { NextRequest, NextResponse } from 'next/server';
import { createAdminCookie } from '@/lib/admin-cookie';

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@sunspice.co';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

export async function POST(request: NextRequest) {
  try {
    let email: string | undefined;
    let password: string | undefined;
    const contentType = request.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const body = await request.json();
      email = (body as { email?: string }).email;
      password = (body as { password?: string }).password;
    } else {
      const form = await request.formData();
      email = (form.get('email') as string | null) ?? undefined;
      password = (form.get('password') as string | null) ?? undefined;
    }
    const emailTrim = email?.trim().toLowerCase() ?? '';
    const passwordTrim = (typeof password === 'string' ? password.trim() : '') || '';
    const emailMatch = emailTrim === ADMIN_EMAIL.toLowerCase().trim();
    const passwordMatch = passwordTrim === ADMIN_PASSWORD.trim();
    if (!emailMatch || !passwordMatch) {
      const isFormPost = contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data');
      if (isFormPost) {
        const loginUrl = new URL('/admin/login', request.url);
        loginUrl.searchParams.set('error', '1');
        return NextResponse.redirect(loginUrl, 302);
      }
      return NextResponse.json({ error: 'Invalid email or password. Use admin@sunspice.co / admin123 if using defaults.' }, { status: 401 });
    }
    const cookie = createAdminCookie();
    const isFormPost = contentType.includes('application/x-www-form-urlencoded') || contentType.includes('multipart/form-data');
    const redirectUrl = new URL('/admin/products', request.url);
    const res = isFormPost ? NextResponse.redirect(redirectUrl, 302) : NextResponse.json({ success: true });
    res.cookies.set(cookie.name, cookie.value, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: cookie.maxAge,
      path: '/',
    });
    return res;
  } catch {
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
