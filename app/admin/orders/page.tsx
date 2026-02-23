import { AdminOrdersClient } from './AdminOrdersClient';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getOrdersForAdmin } from '@/server/db/orders';

export default async function AdminOrdersPage() {
  const supabase = await createServerSupabaseClient();
  const orders = await getOrdersForAdmin(supabase);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
      <AdminOrdersClient initialOrders={orders} />
    </div>
  );
}
