'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';

export function Header() {
  const pathname = usePathname();
  const [user, setUser] = useState<{ id: string; email?: string; phone?: string } | null>(null);
  const [isAdminRole, setIsAdminRole] = useState<boolean | null>(null);
  const isAdminPath = pathname.startsWith('/admin');

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user: u } }) => {
      setUser(u ? { id: u.id, email: u.email ?? undefined, phone: u.phone ?? undefined } : null);
      if (!u) setIsAdminRole(null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      const u = session?.user;
      setUser(u ? { id: u.id, email: u.email ?? undefined, phone: u.phone ?? undefined } : null);
      if (!u) setIsAdminRole(null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    const supabase = createClient();
    const fetchRole = () => {
      supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()
        .then(({ data, error }) => {
          if (error) {
            if (process.env.NODE_ENV === 'development') {
              console.warn('[Header] Profile fetch error:', error.message, error.code);
            }
            setIsAdminRole(false);
            return;
          }
          const role = (data as { role?: string } | null)?.role;
          if (process.env.NODE_ENV === 'development') {
            console.log('[Header] Profile role:', role ?? 'null');
          }
          setIsAdminRole(role?.toLowerCase() === 'admin');
        })
        .catch((err) => {
          if (process.env.NODE_ENV === 'development') {
            console.warn('[Header] Profile fetch failed:', err);
          }
          setIsAdminRole(false);
        });
    };
    const t = setTimeout(fetchRole, 300);
    return () => clearTimeout(t);
  }, [user?.id]);

  if (isAdminPath) return null;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-xl font-semibold text-spice-700">
          <span className="flex h-10 w-10 items-center justify-center rounded-md bg-amber-50 p-1.5">
            <Image src="/logo.png" alt="Sun Spice Co" width={40} height={40} className="h-full w-full object-contain" />
          </span>
          Sun Spice Co
        </Link>
        <nav className="flex items-center gap-4">
          <Link
            href="/"
            className={`rounded px-3 py-2 text-sm font-medium ${pathname === '/' ? 'text-spice-600' : 'text-gray-600 hover:text-spice-600'}`}
          >
            Home
          </Link>
          {user && (
            <>
              <Link
                href="/cart"
                className={`rounded px-3 py-2 text-sm font-medium ${pathname === '/cart' ? 'text-spice-600' : 'text-gray-600 hover:text-spice-600'}`}
              >
                Cart
              </Link>
              <Link
                href="/orders"
                className={`rounded px-3 py-2 text-sm font-medium ${pathname === '/orders' ? 'text-spice-600' : 'text-gray-600 hover:text-spice-600'}`}
              >
                My Orders
              </Link>
            </>
          )}
          {user ? (
            <>
              {isAdminRole && (
                <Link
                  href="/admin/products"
                  className="rounded px-3 py-2 text-sm font-medium text-gray-500 hover:text-gray-700"
                >
                  Admin
                </Link>
              )}
              <form action="/api/auth/signout" method="post">
                <button type="submit" className="btn-secondary text-sm">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link
                href="/auth?signup=1"
                className="rounded px-3 py-2 text-sm font-medium text-gray-600 hover:text-spice-600"
              >
                Create account
              </Link>
              <Link href="/auth" className="btn-primary text-sm">
                Login
              </Link>
              <Link
                href="/admin"
                className="rounded px-3 py-2 text-sm text-gray-500 hover:text-gray-700"
              >
                Admin
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
