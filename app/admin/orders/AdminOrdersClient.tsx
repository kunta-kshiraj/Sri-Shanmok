'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import type { Order } from '@/types/database';
import { OrderDetailModal } from './OrderDetailModal';

export function AdminOrdersClient({ initialOrders }: { initialOrders: Order[] }) {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel('orders-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'orders' },
        (payload) => {
          const newOrder = payload.new as Order;
          setOrders((prev) => [newOrder, ...prev]);
          toast.success(`New order: ${newOrder.id.slice(0, 8)} — ₹${(newOrder.total_amount_paise / 100).toFixed(2)}`);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  function handleUpdated(updated: Order) {
    setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
    if (selectedId === updated.id) setSelectedId(null);
  }

  return (
    <>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Order ID</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Amount</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Date</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-gray-50">
                <td className="border border-gray-200 px-4 py-2 font-mono text-sm">{o.id.slice(0, 8)}…</td>
                <td className="border border-gray-200 px-4 py-2">₹{(o.total_amount_paise / 100).toFixed(2)}</td>
                <td className="border border-gray-200 px-4 py-2">
                  <span className="rounded px-2 py-1 text-xs font-medium bg-spice-100 text-spice-800">{o.order_status}</span>
                </td>
                <td className="border border-gray-200 px-4 py-2 text-sm text-gray-600">
                  {new Date(o.created_at).toLocaleString()}
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  <button
                    type="button"
                    onClick={() => setSelectedId(o.id)}
                    className="text-spice-600 hover:underline text-sm"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedId && (
        <OrderDetailModal
          orderId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdated={handleUpdated}
        />
      )}
    </>
  );
}
