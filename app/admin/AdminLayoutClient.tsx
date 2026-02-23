'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

export function AdminLayoutClient() {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  if (isLoginPage) {
    return (
      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
          <span className="flex items-center gap-2 font-semibold text-spice-700">
            <span className="flex h-8 w-8 items-center justify-center rounded bg-amber-50 p-1">
              <Image src="/logo.png" alt="Sun Spice" width={32} height={32} className="h-full w-full object-contain" />
            </span>
            Sun Spice Admin
          </span>
          <Link href="/" className="text-sm text-gray-500 hover:text-spice-600">Back to store</Link>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/admin" className="flex items-center gap-2 font-semibold text-spice-700">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-amber-50 p-1">
            <Image src="/logo.png" alt="Sun Spice" width={32} height={32} className="h-full w-full object-contain" />
          </span>
          Sun Spice Admin
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/admin" className="text-sm text-gray-600 hover:text-spice-600">Dashboard</Link>
          <Link href="/admin/products" className="text-sm text-gray-600 hover:text-spice-600">Products</Link>
          <Link href="/admin/orders" className="text-sm text-gray-600 hover:text-spice-600">Orders</Link>
          <form action="/api/auth/signout" method="post">
            <button type="submit" className="text-sm text-gray-600 hover:text-spice-600">Sign out</button>
          </form>
          <Link href="/" className="text-sm text-gray-500">Store</Link>
        </nav>
      </div>
    </header>
  );
}
