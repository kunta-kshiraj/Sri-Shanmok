import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseServiceClient } from '@/lib/supabase/server';
import { requireAdminOrCookie } from '@/lib/auth';
import { createProduct } from '@/server/db/products';

export async function POST(request: NextRequest) {
  try {
    await requireAdminOrCookie(request);
    const body = await request.json();
    const { name, slug, description, price_inr, quantity_label, image_urls, stock_quantity, is_out_of_stock } = body;
    if (!name || slug === undefined) {
      return NextResponse.json({ error: 'Name and slug required' }, { status: 400 });
    }
    const supabase = createServerSupabaseServiceClient();
    const product = await createProduct(supabase, {
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      description: description ?? null,
      price_inr: Number(price_inr) || 0,
      quantity_label: quantity_label != null ? String(quantity_label).trim() || null : null,
      image_urls: Array.isArray(image_urls) ? image_urls : [],
      stock_quantity: Number(stock_quantity) ?? 0,
      is_out_of_stock: Boolean(is_out_of_stock),
    });
    return NextResponse.json(product);
  } catch (e) {
    if (e instanceof Response) throw e;
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
