import { NextRequest, NextResponse } from 'next/server';
import { createAdminCookie } from '@/lib/admin-cookie';

const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || 'admin123').trim();

/**
 * GET /api/admin/enter?key=xxx — sets admin cookie and redirects to /admin.
 * Called after /admin/enter?key=xxx redirects here (cookies can only be set in Route Handlers).
 */
export async function GET(request: NextRequest) {
  const key = request.nextUrl.searchParams.get('key')?.trim();
  if (key !== ADMIN_PASSWORD) {
    return NextResponse.redirect(new URL('/admin/login?error=1', request.url), 302);
  }

  const cookie = createAdminCookie();
  const res = NextResponse.redirect(new URL('/admin/products', request.url), 302);
  res.cookies.set(cookie.name, cookie.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: cookie.maxAge,
    path: '/',
  });
  return res;
}
