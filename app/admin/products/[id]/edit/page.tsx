import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getProductById } from '@/server/db/products';
import { notFound } from 'next/navigation';
import { ProductForm } from '@/components/admin/ProductForm';

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const product = await getProductById(supabase, id);
  if (!product) notFound();

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Edit product</h1>
      <ProductForm product={product} />
    </div>
  );
}
