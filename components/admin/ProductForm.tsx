'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import type { Product } from '@/types/database';
import { DeleteProductButton } from '@/components/admin/DeleteProductButton';

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [description, setDescription] = useState(product?.description ?? '');
  const [priceInr, setPriceInr] = useState(product ? (product.price_inr / 100).toString() : '');
  const [quantityLabel, setQuantityLabel] = useState(product?.quantity_label ?? '');
  const [stockQuantity, setStockQuantity] = useState(product != null ? String(product.stock_quantity) : '');
  const [isOutOfStock, setIsOutOfStock] = useState(product?.is_out_of_stock ?? false);
  const [imageUrls, setImageUrls] = useState<string[]>(product?.image_urls ?? []);
  const [uploading, setUploading] = useState(false);

  function slugify(s: string) {
    return s
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '');
  }

  function handleNameChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = e.target.value;
    setName(v);
    if (!product) setSlug(slugify(v));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const form = new FormData();
      form.set('file', file);
      const res = await fetch('/api/admin/upload', { method: 'POST', body: form });
      let data: { url?: string; error?: string } = {};
      const contentType = res.headers.get('Content-Type') ?? '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch {
          data = { error: 'Invalid response from server' };
        }
      } else if (!res.ok) {
        data = { error: 'Upload failed' };
      }
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setImageUrls((prev) => [...prev, data.url]);
      toast.success('Image uploaded');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  function removeImage(url: string) {
    setImageUrls((prev) => prev.filter((u) => u !== url));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const pricePaise = Math.round(parseFloat(priceInr) * 100);
    if (isNaN(pricePaise) || pricePaise < 0) {
      toast.error('Invalid price');
      return;
    }
    setLoading(true);
    try {
      const url = product ? `/api/admin/products/${product.id}` : '/api/admin/products';
      const method = product ? 'PATCH' : 'POST';
      const body = {
        name: name.trim(),
        slug: slug.trim() || slugify(name),
        description: description.trim() || null,
        price_inr: pricePaise,
        quantity_label: quantityLabel.trim() || null,
        image_urls: imageUrls,
        stock_quantity: parseInt(stockQuantity.replace(/\D/g, '') || '0', 10),
        is_out_of_stock: isOutOfStock,
      };
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      let data: { error?: string } = {};
      const contentType = res.headers.get('Content-Type') ?? '';
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch {
          data = { error: 'Invalid response from server' };
        }
      } else if (!res.ok) {
        data = { error: res.status === 403 ? 'Access denied' : 'Something went wrong' };
      }
      if (!res.ok) throw new Error(data.error || 'Failed');
      toast.success(product ? 'Product updated' : 'Product created');
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700">Name *</label>
        <input
          value={name}
          onChange={handleNameChange}
          className="input-field mt-1"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Slug *</label>
        <input
          value={slug}
          onChange={(e) => setSlug(e.target.value)}
          className="input-field mt-1"
          placeholder="url-friendly-name"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Description</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="input-field mt-1"
          rows={3}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Price (₹) *</label>
        <input
          type="number"
          step="0.01"
          min="0"
          value={priceInr}
          onChange={(e) => setPriceInr(e.target.value)}
          className="input-field mt-1 w-32"
          required
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Quantity (e.g. 500g, 1 kg)</label>
        <input
          type="text"
          value={quantityLabel}
          onChange={(e) => setQuantityLabel(e.target.value)}
          className="input-field mt-1"
          placeholder="500g"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700">Stock quantity</label>
        <input
          type="text"
          inputMode="numeric"
          value={stockQuantity}
          onChange={(e) => setStockQuantity(e.target.value.replace(/\D/g, ''))}
          className="input-field mt-1 w-32"
          placeholder="0"
        />
      </div>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isOutOfStock}
          onChange={(e) => setIsOutOfStock(e.target.checked)}
          className="rounded border-gray-300"
        />
        <span className="text-sm text-gray-700">Out of stock (hide from purchase)</span>
      </label>
      <div>
        <label className="block text-sm font-medium text-gray-700">Images</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {imageUrls.map((url) => (
            <div key={url} className="relative">
              <img src={url} alt="" className="h-20 w-20 rounded border object-cover" />
              <button
                type="button"
                onClick={() => removeImage(url)}
                className="absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 py-0.5 text-xs text-white"
              >
                ×
              </button>
            </div>
          ))}
          <label className="flex h-20 w-20 cursor-pointer items-center justify-center rounded border border-dashed border-gray-300 text-gray-500 hover:bg-gray-50">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageUpload}
              disabled={uploading}
            />
            {uploading ? '…' : '+'}
          </label>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-4">
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? 'Saving...' : product ? 'Update' : 'Create'}
        </button>
        <Link href="/admin/products" className="btn-secondary">Cancel</Link>
        {product && (
          <DeleteProductButton productId={product.id} productName={product.name} variant="button" />
        )}
      </div>
    </form>
  );
}
