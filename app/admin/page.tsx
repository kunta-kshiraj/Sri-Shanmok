import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getProducts } from '@/server/db/products';
import { getOrdersForAdmin } from '@/server/db/orders';

export default async function AdminDashboardPage() {
  let products: { id: string; name: string }[] = [];
  let orders: { id: string; total_amount_paise: number; order_status: string; created_at: string }[] = [];
  let errorMessage: string | null = null;

  try {
    const supabase = await createServerSupabaseClient();
    const [productsResult, ordersResult] = await Promise.allSettled([
      getProducts(supabase),
      getOrdersForAdmin(supabase),
    ]);
    if (productsResult.status === 'fulfilled') products = productsResult.value;
    else errorMessage = 'Could not load products.';
    if (ordersResult.status === 'fulfilled') orders = ordersResult.value;
    else if (!errorMessage) errorMessage = 'Could not load orders.';
  } catch {
    errorMessage = 'Could not load dashboard data. You can still use Products and Orders below.';
  }

  const recentOrders = orders.slice(0, 10);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
      {errorMessage && (
        <p className="mt-2 rounded-lg bg-amber-50 px-4 py-2 text-sm text-amber-800">
          {errorMessage}
        </p>
      )}
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/admin/products" className="card p-6 hover:shadow-md">
          <p className="text-sm font-medium text-gray-500">Products</p>
          <p className="text-2xl font-bold text-gray-900">{products.length}</p>
          <p className="mt-1 text-sm text-spice-600">Manage products →</p>
        </Link>
        <Link href="/admin/orders" className="card p-6 hover:shadow-md">
          <p className="text-sm font-medium text-gray-500">Orders</p>
          <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
          <p className="mt-1 text-sm text-spice-600">View orders →</p>
        </Link>
      </div>
      <div className="mt-8">
        <h2 className="font-semibold text-gray-900">Recent orders</h2>
        <ul className="mt-4 space-y-2">
          {recentOrders.length === 0 ? (
            <li className="text-gray-500">No orders yet.</li>
          ) : (
            recentOrders.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/orders?highlight=${o.id}`}
                  className="flex justify-between rounded border border-gray-200 bg-white px-4 py-2 hover:bg-gray-50"
                >
                  <span className="font-mono text-sm">{o.id.slice(0, 8)}</span>
                  <span className="text-sm text-gray-600">₹{(o.total_amount_paise / 100).toFixed(2)} — {o.order_status}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
