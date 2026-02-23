import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getProductBySlug } from '@/server/db/products';
import { formatProductPrice } from '@/lib/format';
import { ProductActions } from './ProductActions';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const product = await getProductBySlug(supabase, slug);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/" className="text-sm text-spice-600 hover:underline">← Back to products</Link>
      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="aspect-square relative overflow-hidden rounded-xl bg-gray-100">
          {product.image_urls?.[0] ? (
            <Image
              src={product.image_urls[0]}
              alt={product.name}
              fill
              className="object-cover"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-gray-400">No image</div>
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-2 text-2xl font-semibold text-spice-600">{formatProductPrice(product.price_inr, product.quantity_label)}</p>
          {product.description && (
            <p className="mt-4 text-gray-600">{product.description}</p>
          )}
          <ProductActions product={product} />
        </div>
      </div>
    </div>
  );
}
