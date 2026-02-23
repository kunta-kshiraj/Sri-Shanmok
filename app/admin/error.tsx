'use client';

import Link from 'next/link';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4">
      <div className="card max-w-md p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-900">Something went wrong</h2>
        <p className="mt-2 text-sm text-gray-600">
          The admin dashboard had a problem loading. You can try again or go straight to Products or Orders.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button onClick={reset} className="btn-primary">
            Try again
          </button>
          <Link href="/admin/products" className="btn-secondary">
            Go to Products
          </Link>
          <Link href="/admin/orders" className="btn-secondary">
            Go to Orders
          </Link>
        </div>
        <p className="mt-6 text-xs text-gray-400">
          <Link href="/admin/login" className="hover:underline">Back to admin login</Link>
        </p>
      </div>
    </div>
  );
}
