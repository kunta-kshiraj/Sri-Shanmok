'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export function DeleteProductButton({
  productId,
  productName,
  variant = 'link',
}: {
  productId: string;
  productName?: string;
  variant?: 'link' | 'button';
}) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const message = productName
      ? `Delete "${productName}"? This cannot be undone.`
      : 'Delete this product? This cannot be undone.';
    if (!confirm(message)) return;

    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/products/${productId}`, { method: 'DELETE' });
      let data: { error?: string } = {};
      const contentType = res.headers.get('Content-Type') ?? '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch {
          data = { error: 'Invalid response' };
        }
      }
      if (!res.ok) throw new Error(data.error || 'Failed to delete');
      toast.success('Product deleted');
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete');
    } finally {
      setDeleting(false);
    }
  }

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={handleDelete}
        disabled={deleting}
        className="rounded border border-red-200 bg-red-50 px-3 py-1.5 text-sm text-red-700 hover:bg-red-100 disabled:opacity-50"
      >
        {deleting ? 'Deleting…' : 'Delete product'}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="text-red-600 hover:underline text-sm disabled:opacity-50"
    >
      {deleting ? '…' : 'Delete'}
    </button>
  );
}
