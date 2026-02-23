import { redirect } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/auth';
import { getOrderWithItems } from '@/server/db/orders';

export default async function OrderSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ orderId?: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/auth?redirect=/orders');
  const { orderId } = await searchParams;
  if (!orderId) redirect('/orders');

  const supabase = await createServerSupabaseClient();
  const order = await getOrderWithItems(supabase, orderId);
  if (!order || order.user_id !== user.id) redirect('/orders');

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <div className="card p-8 text-center">
        <h1 className="text-2xl font-bold text-green-700">Order confirmed</h1>
        <p className="mt-2 text-gray-600">
          Thank you for your order. We&apos;ll notify you when it ships.
        </p>
        <p className="mt-4 font-mono text-sm text-gray-500">Order ID: {order.id}</p>
        <p className="mt-2 text-lg font-semibold">Total: ₹{(order.total_amount_paise / 100).toFixed(2)}</p>
        <ul className="mt-6 space-y-2 text-left text-sm text-gray-600">
          {order.order_items.map((i) => (
            <li key={i.id}>
              {i.product_name} × {i.quantity} — ₹{(i.line_total_paise / 100).toFixed(2)}
            </li>
          ))}
        </ul>
        <div className="mt-8 flex justify-center gap-4">
          <Link href="/orders" className="btn-primary">View all orders</Link>
          <Link href="/" className="btn-secondary">Continue shopping</Link>
        </div>
      </div>
    </div>
  );
}
