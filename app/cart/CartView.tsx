'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { CART_STORAGE_KEY } from '@/types/cart';
import type { CartItem } from '@/types/cart';
import { formatProductPrice } from '@/lib/format';

function getCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setCart(items: CartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
}

export function CartView() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setItems(getCart());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const handler = () => setItems(getCart());
    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, [mounted]);

  function updateQty(productId: string, delta: number) {
    const cart = getCart();
    const i = cart.findIndex((x) => x.productId === productId);
    if (i === -1) return;
    cart[i].quantity += delta;
    if (cart[i].quantity < 1) cart.splice(i, 1);
    setCart(cart);
    setItems([...cart]);
  }

  function remove(productId: string) {
    const cart = getCart().filter((x) => x.productId !== productId);
    setCart(cart);
    setItems(cart);
  }

  if (!mounted) {
    return <p className="mt-4 text-gray-500">Loading cart...</p>;
  }

  if (items.length === 0) {
    return (
      <div className="mt-6 card p-8 text-center">
        <p className="text-gray-600">Your cart is empty.</p>
        <Link href="/" className="mt-4 inline-block btn-primary">Browse products</Link>
      </div>
    );
  }

  const totalPaise = items.reduce((s, i) => s + i.pricePaise * i.quantity, 0);

  return (
    <div className="mt-6 space-y-4">
      <ul className="space-y-4">
        {items.map((item) => (
          <li key={item.productId} className="card flex gap-4 p-4">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
              {item.imageUrl ? (
                <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-400 text-xs">No image</div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/products/${item.slug}`} className="font-medium text-gray-900 hover:underline">
                {item.name}
              </Link>
              <p className="text-spice-600 font-medium">{formatProductPrice(item.pricePaise, item.quantityLabel)} each</p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateQty(item.productId, -1)}
                  className="rounded border border-gray-300 px-2 py-1 text-sm hover:bg-gray-50"
                >
                  −
                </button>
                <span className="w-8 text-center text-sm">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => updateQty(item.productId, 1)}
                  className="rounded border border-gray-300 px-2 py-1 text-sm hover:bg-gray-50"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => remove(item.productId)}
                  className="ml-2 text-sm text-red-600 hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
            <div className="text-right font-medium">
              ₹{((item.pricePaise * item.quantity) / 100).toFixed(2)}
            </div>
          </li>
        ))}
      </ul>
      <div className="card flex items-center justify-between p-4">
        <span className="text-lg font-semibold">Total: ₹{(totalPaise / 100).toFixed(2)}</span>
        <Link href="/checkout" className="btn-primary">Proceed to checkout</Link>
      </div>
      <p className="text-sm text-gray-500">
        <Link href="/auth" className="text-spice-600 hover:underline">Login</Link> required for checkout.
      </p>
    </div>
  );
}
