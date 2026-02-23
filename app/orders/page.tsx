import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/auth';
import { getOrdersByUserId } from '@/server/db/orders';

function isNextRedirect(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'digest' in err &&
    typeof (err as { digest?: string }).digest === 'string' &&
    (err as { digest: string }).digest.startsWith('NEXT_')
  );
}

export default async function OrdersPage() {
  try {
    const user = await getCurrentUser();
    if (!user) redirect('/auth?redirect=/orders');

    const supabase = await createServerSupabaseClient();
    const orders = await getOrdersByUserId(supabase, user.id);

    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900">My orders</h1>
        {orders.length === 0 ? (
          <div className="mt-6 card p-8 text-center">
            <p className="text-gray-600">No existing orders.</p>
            <Link href="/" className="mt-4 inline-block btn-primary">Browse products</Link>
          </div>
        ) : (
          <ul className="mt-6 space-y-4">
            {orders.map((o) => (
              <li key={o.id} className="card overflow-hidden">
                <Link href={`/orders/${o.id}`} className="block p-4 hover:bg-gray-50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-sm text-gray-500">{o.id.slice(0, 8)}...</span>
                    <span className="rounded-full px-2 py-1 text-xs font-medium bg-spice-100 text-spice-800">
                      {o.order_status ?? '—'}
                    </span>
                  </div>
                  <p className="mt-2 font-semibold">₹{((o.total_amount_paise ?? 0) / 100).toFixed(2)}</p>
                  <p className="text-sm text-gray-500">
                    {o.created_at ? new Date(o.created_at).toLocaleString() : '—'}
                  </p>
                  {o.tracking_url && (
                    <a
                      href={o.tracking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-sm text-spice-600 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      Track: {o.tracking_id || 'Link'}
                    </a>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  } catch (err) {
    if (isNextRedirect(err)) throw err;
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900">My orders</h1>
        <div className="mt-6 card p-8 text-center">
          <p className="text-gray-600">We couldn’t load your orders. Please sign in again or try later.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/auth?redirect=/orders" className="btn-primary">Sign in again</Link>
            <Link href="/" className="btn-secondary">Home</Link>
          </div>
        </div>
      </div>
    );
  }
}
