'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import type { Product } from '@/types/database';
import { CART_STORAGE_KEY } from '@/types/cart';
import type { CartItem } from '@/types/cart';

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

export function ProductActions({ product }: { product: Product }) {
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);

  const maxQty = product.is_out_of_stock ? 0 : Math.max(1, product.stock_quantity || 99);

  function addToCart() {
    const cart = getCart();
    const existing = cart.find((i) => i.productId === product.id);
    const qty = Math.min(quantity, maxQty);
    if (qty < 1) {
      toast.error('Invalid quantity');
      return;
    }
    if (existing) {
      existing.quantity += qty;
    } else {
      cart.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        pricePaise: product.price_inr,
        quantityLabel: product.quantity_label ?? undefined,
        quantity: qty,
        imageUrl: product.image_urls?.[0],
      });
    }
    setCart(cart);
    toast.success('Added to cart');
  }

  function buyNow() {
    addToCart();
    router.push('/checkout');
  }

  if (product.is_out_of_stock) {
    return (
      <p className="mt-6 text-gray-500">This product is currently out of stock.</p>
    );
  }

  return (
    <div className="mt-6 space-y-4">
      <div>
        <label htmlFor="qty" className="block text-sm font-medium text-gray-700">Quantity</label>
        <select
          id="qty"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          className="input-field mt-1 w-24"
        >
          {Array.from({ length: maxQty }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
      </div>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => { setLoading(true); addToCart(); setLoading(false); }}
          disabled={loading}
          className="btn-secondary"
        >
          Add to cart
        </button>
        <button
          type="button"
          onClick={() => { setLoading(true); addToCart(); router.push('/checkout'); setLoading(false); }}
          disabled={loading}
          className="btn-primary"
        >
          Buy now
        </button>
      </div>
      <p className="text-sm text-gray-500">
        <Link href="/auth" className="text-spice-600 hover:underline">Login</Link> required for checkout.
      </p>
    </div>
  );
}
