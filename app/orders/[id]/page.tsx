import { notFound } from 'next/navigation';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/auth';
import { getOrderWithItems } from '@/server/db/orders';

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) notFound();
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const order = await getOrderWithItems(supabase, id);
  if (!order || order.user_id !== user.id) notFound();

  const addr = order.address_snapshot;
  const addressLines = [addr.line1, addr.line2, addr.city, addr.state, addr.pincode].filter(Boolean);

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/orders" className="text-sm text-spice-600 hover:underline">← My orders</Link>
      <div className="mt-6 card p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-gray-900">Order {order.id.slice(0, 8)}</h1>
          <span className="rounded-full px-3 py-1 text-sm font-medium bg-spice-100 text-spice-800">
            {order.order_status}
          </span>
        </div>
        <p className="mt-2 text-gray-500">Payment: {order.payment_status}</p>
        <p className="text-lg font-semibold text-spice-600">₹{(order.total_amount_paise / 100).toFixed(2)}</p>
        <p className="text-sm text-gray-500">{new Date(order.created_at).toLocaleString()}</p>

        {(order.tracking_id || order.tracking_url) && (
          <div className="mt-4">
            <p className="text-sm font-medium text-gray-700">Tracking</p>
            <p className="text-sm text-gray-600">{order.courier_name && `${order.courier_name} — `}{order.tracking_id}</p>
            {order.tracking_url && (
              <a
                href={order.tracking_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-spice-600 hover:underline"
              >
                Track shipment
              </a>
            )}
          </div>
        )}

        <div className="mt-6 border-t pt-4">
          <h2 className="font-semibold text-gray-900">Items</h2>
          <ul className="mt-2 space-y-2">
            {order.order_items.map((i) => (
              <li key={i.id} className="flex justify-between text-sm">
                <span>{i.product_name} × {i.quantity}</span>
                <span>₹{(i.line_total_paise / 100).toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 border-t pt-4">
          <h2 className="font-semibold text-gray-900">Delivery address</h2>
          <p className="mt-1 text-sm text-gray-600">{addr.full_name && `${addr.full_name}, `}{addr.phone && `${addr.phone}, `}</p>
          <p className="text-sm text-gray-600">{addressLines.join(', ')}</p>
          {addr.landmark && <p className="text-sm text-gray-500">Landmark: {addr.landmark}</p>}
        </div>
      </div>
    </div>
  );
}
