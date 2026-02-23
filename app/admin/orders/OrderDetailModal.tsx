'use client';

import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import type { OrderWithItems } from '@/types/database';
import type { AddressSnapshot } from '@/types/database';

export function OrderDetailModal({
  orderId,
  onClose,
  onUpdated,
}: {
  orderId: string;
  onClose: () => void;
  onUpdated: (order: import('@/types/database').Order) => void;
}) {
  const [order, setOrder] = useState<OrderWithItems | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [orderStatus, setOrderStatus] = useState('');
  const [courierName, setCourierName] = useState('');
  const [trackingId, setTrackingId] = useState('');
  const [trackingUrl, setTrackingUrl] = useState('');

  useEffect(() => {
    fetch(`/api/admin/orders/${orderId}`)
      .then((r) => r.json())
      .then((data) => {
        setOrder(data);
        setOrderStatus(data?.order_status ?? '');
        setCourierName(data?.courier_name ?? '');
        setTrackingId(data?.tracking_id ?? '');
        setTrackingUrl(data?.tracking_url ?? '');
      })
      .catch(() => toast.error('Failed to load order'))
      .finally(() => setLoading(false));
  }, [orderId]);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_status: orderStatus,
          courier_name: courierName || undefined,
          tracking_id: trackingId || undefined,
          tracking_url: trackingUrl || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed');
      onUpdated(data);
      setOrder(data);
      toast.success('Order updated');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    } finally {
      setSaving(false);
    }
  }

  if (loading || !order) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="card max-h-[90vh] w-full max-w-2xl overflow-auto p-6">
          <p className="text-gray-500">Loading…</p>
        </div>
      </div>
    );
  }

  const addr = order.address_snapshot as AddressSnapshot;
  const addressLines = [addr?.line1, addr?.line2, addr?.city, addr?.state, addr?.pincode].filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card max-h-[90vh] w-full max-w-2xl overflow-auto p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">Order {order.id.slice(0, 8)}</h2>
          <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl leading-none">
            ×
          </button>
        </div>
        <p className="mt-2 text-gray-600">₹{(order.total_amount_paise / 100).toFixed(2)} — {order.payment_status}</p>

        <div className="mt-6 border-t pt-4">
          <h3 className="font-semibold text-gray-900">Items</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {order.order_items?.map((i) => (
              <li key={i.id}>{i.product_name} × {i.quantity} — ₹{(i.line_total_paise / 100).toFixed(2)}</li>
            ))}
          </ul>
        </div>

        <div className="mt-4 border-t pt-4">
          <h3 className="font-semibold text-gray-900">Delivery address</h3>
          <p className="mt-1 text-sm text-gray-600">{addr?.full_name}, {addr?.phone}</p>
          <p className="text-sm text-gray-600">{addressLines.join(', ')}</p>
        </div>

        <div className="mt-6 border-t pt-4 space-y-3">
          <h3 className="font-semibold text-gray-900">Update status</h3>
          <div>
            <label className="block text-sm text-gray-700">Order status</label>
            <select
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value)}
              className="input-field mt-1 w-full"
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm text-gray-700">Courier name</label>
            <input
              value={courierName}
              onChange={(e) => setCourierName(e.target.value)}
              className="input-field mt-1"
              placeholder="e.g. Delhivery"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700">Tracking ID</label>
            <input
              value={trackingId}
              onChange={(e) => setTrackingId(e.target.value)}
              className="input-field mt-1"
              placeholder="Tracking number"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-700">Tracking URL</label>
            <input
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              className="input-field mt-1"
              placeholder="https://..."
            />
          </div>
          <button type="button" onClick={handleSave} disabled={saving} className="btn-primary mt-2">
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
