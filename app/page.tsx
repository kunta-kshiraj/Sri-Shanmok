import Link from 'next/link';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getProducts } from '@/server/db/products';
import { formatProductPrice } from '@/lib/format';
import Image from 'next/image';

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const products = await getProducts(supabase);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-gray-900">Sun Spice Co</h1>
        <p className="mt-2 italic text-gray-600">From Sun to Soul</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {products.length === 0 ? (
          <p className="col-span-full text-center text-gray-500">No products yet. Run the seed script or add from Admin.</p>
        ) : (
          products.map((p) => (
            <Link
              key={p.id}
              href={`/products/${p.slug}`}
              className="card overflow-hidden transition hover:shadow-md"
            >
              <div className="aspect-square relative bg-gray-100">
                {p.image_urls?.[0] ? (
                  <Image
                    src={p.image_urls[0]}
                    alt={p.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 640px) 100vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-400">No image</div>
                )}
                {p.is_out_of_stock && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white font-medium">
                    Out of stock
                  </div>
                )}
              </div>
              <div className="p-4">
                <h2 className="font-semibold text-gray-900">{p.name}</h2>
                <p className="mt-1 text-spice-600 font-medium">{formatProductPrice(p.price_inr, p.quantity_label)}</p>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
