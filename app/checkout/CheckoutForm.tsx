'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';
import toast from 'react-hot-toast';
import type { Address } from '@/types/database';
import type { AddressSnapshot } from '@/types/database';
import { CART_STORAGE_KEY } from '@/types/cart';
import type { CartItem } from '@/types/cart';

declare global {
  interface Window {
    Razorpay?: new (options: {
      key: string;
      amount: number;
      currency: string;
      order_id: string;
      name: string;
      description?: string;
      handler: (res: { razorpay_payment_id: string; razorpay_signature: string }) => void;
      prefill?: { email?: string; contact?: string };
    }) => { open: () => void };
  }
}

function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function clearCart() {
  localStorage.setItem(CART_STORAGE_KEY, '[]');
}

export function CheckoutForm({ addresses }: { addresses: Address[] }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const [useSaved, setUseSaved] = useState(addresses.length > 0);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(addresses[0]?.id ?? '');
  const [form, setForm] = useState<AddressSnapshot>({
    full_name: '',
    phone: '',
    line1: '',
    line2: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCart(getCart());
    setMounted(true);
  }, []);

  useEffect(() => {
    const addr = addresses.find((a) => a.id === selectedAddressId);
    if (addr) {
      setForm({
        full_name: addr.full_name ?? '',
        phone: addr.phone ?? '',
        line1: addr.line1,
        line2: addr.line2 ?? '',
        city: addr.city,
        state: addr.state,
        pincode: addr.pincode,
        landmark: addr.landmark ?? '',
      });
    }
  }, [selectedAddressId, addresses]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const address: AddressSnapshot = useSaved && addresses.find((a) => a.id === selectedAddressId)
      ? {
          full_name: form.full_name || undefined,
          phone: form.phone || undefined,
          line1: form.line1,
          line2: form.line2 || undefined,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          landmark: form.landmark || undefined,
        }
      : {
          full_name: form.full_name || undefined,
          phone: form.phone || undefined,
          line1: form.line1,
          line2: form.line2 || undefined,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          landmark: form.landmark || undefined,
        };
    if (!address.line1 || !address.city || !address.state || !address.pincode) {
      toast.error('Please fill address (line1, city, state, pincode)');
      return;
    }
    const cartPayload = cart.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    if (cartPayload.length === 0) {
      toast.error('Cart is empty');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cart: cartPayload, address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create order');
      const { orderId, razorpayOrderId, amount } = data;
      const keyRes = await fetch('/api/razorpay/key');
      const { key } = await keyRes.json();
      if (!key || !window.Razorpay) {
        toast.error('Payment not configured');
        setLoading(false);
        return;
      }
      const rzp = new window.Razorpay({
        key,
        amount,
        currency: 'INR',
        order_id: razorpayOrderId,
        name: 'Sun Spice Co',
        description: 'Order payment',
        handler: async (response) => {
          try {
            const verifyRes = await fetch('/api/razorpay/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: razorpayOrderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok) throw new Error(verifyData.error || 'Verification failed');
            clearCart();
            window.location.href = `/orders/success?orderId=${orderId}`;
          } catch (err) {
            toast.error(err instanceof Error ? err.message : 'Payment verification failed');
          }
        },
      });
      rzp.open();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) return <p className="mt-4 text-gray-500">Loading...</p>;
  if (cart.length === 0) {
    return (
      <div className="mt-6 card p-6">
        <p className="text-gray-600">Your cart is empty. Add items from the store.</p>
        <a href="/" className="mt-4 inline-block btn-primary">Browse products</a>
      </div>
    );
  }

  const totalPaise = cart.reduce((s, i) => s + i.pricePaise * i.quantity, 0);

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />
      <form onSubmit={handleSubmit} className="mt-6 space-y-6">
        <div className="card p-4">
          <h2 className="font-semibold text-gray-900">Delivery address</h2>
          {addresses.length > 0 && (
            <label className="mt-2 flex items-center gap-2">
              <input
                type="checkbox"
                checked={useSaved}
                onChange={(e) => setUseSaved(e.target.checked)}
                className="rounded border-gray-300"
              />
              Use saved address
            </label>
          )}
          {useSaved && addresses.length > 0 ? (
            <select
              value={selectedAddressId}
              onChange={(e) => setSelectedAddressId(e.target.value)}
              className="input-field mt-2"
            >
              {addresses.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.line1}, {a.city} - {a.pincode}
                </option>
              ))}
            </select>
          ) : null}
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700">Full name</label>
              <input
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                className="input-field mt-1"
                placeholder="Full name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="input-field mt-1"
                placeholder="Phone"
              />
            </div>
          </div>
          <div className="mt-2">
            <label className="block text-sm font-medium text-gray-700">Address line 1 *</label>
            <input
              value={form.line1}
              onChange={(e) => setForm((f) => ({ ...f, line1: e.target.value }))}
              className="input-field mt-1"
              required
              placeholder="Street, building"
            />
          </div>
          <div className="mt-2">
            <label className="block text-sm font-medium text-gray-700">Address line 2</label>
            <input
              value={form.line2}
              onChange={(e) => setForm((f) => ({ ...f, line2: e.target.value }))}
              className="input-field mt-1"
              placeholder="Optional"
            />
          </div>
          <div className="mt-2 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-gray-700">City *</label>
              <input
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                className="input-field mt-1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">State *</label>
              <input
                value={form.state}
                onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                className="input-field mt-1"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Pincode *</label>
              <input
                value={form.pincode}
                onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
                className="input-field mt-1"
                required
                placeholder="e.g. 500001"
              />
            </div>
          </div>
          <div className="mt-2">
            <label className="block text-sm font-medium text-gray-700">Landmark (optional)</label>
            <input
              value={form.landmark}
              onChange={(e) => setForm((f) => ({ ...f, landmark: e.target.value }))}
              className="input-field mt-1"
              placeholder="Near..."
            />
          </div>
        </div>

        <div className="card p-4">
          <h2 className="font-semibold text-gray-900">Order summary</h2>
          <ul className="mt-2 space-y-1 text-sm text-gray-600">
            {cart.map((i) => (
              <li key={i.productId}>
                {i.name} × {i.quantity} — ₹{((i.pricePaise * i.quantity) / 100).toFixed(2)}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-lg font-semibold">Total: ₹{(totalPaise / 100).toFixed(2)}</p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Preparing payment...' : 'Pay ₹' + (totalPaise / 100).toFixed(2)}
        </button>
      </form>
    </>
  );
}
