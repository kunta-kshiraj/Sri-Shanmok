import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getProducts } from '@/server/db/products';
import { formatProductPrice } from '@/lib/format';
import { DeleteProductButton } from '@/components/admin/DeleteProductButton';

export default async function AdminProductsPage() {
  const supabase = await createServerSupabaseClient();
  const products = await getProducts(supabase);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Products</h1>
        <Link href="/admin/products/new" className="btn-primary">Add product</Link>
      </div>
      <div className="mt-6 overflow-x-auto">
        <table className="w-full border-collapse border border-gray-200">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Image</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Name</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Price</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Stock</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Status</th>
              <th className="border border-gray-200 px-4 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="border border-gray-200 px-4 py-2">
                  {p.image_urls?.[0] ? (
                    <div className="relative h-12 w-12">
                      <Image src={p.image_urls[0]} alt={p.name} fill className="object-cover rounded" />
                    </div>
                  ) : (
                    <span className="text-gray-400 text-sm">—</span>
                  )}
                </td>
                <td className="border border-gray-200 px-4 py-2 font-medium">{p.name}</td>
                <td className="border border-gray-200 px-4 py-2">{formatProductPrice(p.price_inr, p.quantity_label)}</td>
                <td className="border border-gray-200 px-4 py-2">{p.stock_quantity}</td>
                <td className="border border-gray-200 px-4 py-2">
                  {p.is_out_of_stock ? (
                    <span className="text-red-600 text-sm">Out of stock</span>
                  ) : (
                    <span className="text-green-600 text-sm">In stock</span>
                  )}
                </td>
                <td className="border border-gray-200 px-4 py-2 flex items-center gap-3">
                  <Link href={`/admin/products/${p.id}/edit`} className="text-spice-600 hover:underline text-sm">Edit</Link>
                  <DeleteProductButton productId={p.id} productName={p.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="py-8 text-center text-gray-500">No products. <Link href="/admin/products/new" className="text-spice-600 hover:underline">Add one</Link>.</p>
        )}
      </div>
    </div>
  );
}
