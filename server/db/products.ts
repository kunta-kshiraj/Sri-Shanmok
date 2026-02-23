import type { SupabaseClient } from '@supabase/supabase-js';
import type { Product } from '@/types/database';

export async function getProducts(supabase: SupabaseClient): Promise<Product[]> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function getProductBySlug(
  supabase: SupabaseClient,
  slug: string
): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('slug', slug)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Product;
}

export async function getProductById(
  supabase: SupabaseClient,
  id: string
): Promise<Product | null> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Product;
}

export async function getProductsByIds(
  supabase: SupabaseClient,
  ids: string[]
): Promise<Product[]> {
  if (ids.length === 0) return [];
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .in('id', ids);
  if (error) throw error;
  return (data ?? []) as Product[];
}

export async function createProduct(
  supabase: SupabaseClient,
  input: {
    name: string;
    slug: string;
    description?: string | null;
    price_inr: number;
    quantity_label?: string | null;
    image_urls?: string[];
    stock_quantity: number;
    is_out_of_stock?: boolean;
  }
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .insert({
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      price_inr: input.price_inr,
      quantity_label: input.quantity_label ?? null,
      image_urls: input.image_urls ?? [],
      stock_quantity: input.stock_quantity,
      is_out_of_stock: input.is_out_of_stock ?? false,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function updateProduct(
  supabase: SupabaseClient,
  id: string,
  input: Partial<{
    name: string;
    slug: string;
    description: string | null;
    price_inr: number;
    quantity_label: string | null;
    image_urls: string[];
    stock_quantity: number;
    is_out_of_stock: boolean;
  }>
): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Product;
}

export async function deleteProduct(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.from('products').delete().eq('id', id);
  if (error) throw error;
}
