import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseServiceClient } from '@/lib/supabase/server';
import { requireAdminOrCookie } from '@/lib/auth';
import { updateProduct, deleteProduct, getProductById } from '@/server/db/products';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminOrCookie(request);
    const { id } = await params;
    const body = await request.json();
    const supabase = createServerSupabaseServiceClient();
    const existing = await getProductById(supabase, id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const product = await updateProduct(supabase, id, {
      name: body.name,
      slug: body.slug,
      description: body.description,
      price_inr: body.price_inr,
      quantity_label: body.quantity_label,
      image_urls: body.image_urls,
      stock_quantity: body.stock_quantity,
      is_out_of_stock: body.is_out_of_stock,
    });
    return NextResponse.json(product);
  } catch (e) {
    if (e instanceof Response) throw e;
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminOrCookie(request);
    const { id } = await params;
    const supabase = createServerSupabaseServiceClient();
    await deleteProduct(supabase, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    if (e instanceof Response) throw e;
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
