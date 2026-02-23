import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseServiceClient } from '@/lib/supabase/server';
import { requireAdminOrCookie } from '@/lib/auth';
import { getOrderWithItems, updateOrderStatus } from '@/server/db/orders';
import { getProfileById } from '@/server/db/profiles';
import { sendOrderShipped } from '@/server/notifications/order-notifications';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminOrCookie(request);
    const { id } = await params;
    const supabase = createServerSupabaseServiceClient();
    const order = await getOrderWithItems(supabase, id);
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(order);
  } catch (e) {
    if (e instanceof Response) throw e;
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminOrCookie(request);
    const { id } = await params;
    const body = await request.json();
    const supabase = createServerSupabaseServiceClient();
    const previous = await getOrderWithItems(supabase, id);
    if (!previous) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const wasShipped = previous.order_status === 'shipped';
    const newStatus = body.order_status ?? previous.order_status;

    const order = await updateOrderStatus(supabase, id, {
      order_status: newStatus,
      courier_name: body.courier_name,
      tracking_id: body.tracking_id,
      tracking_url: body.tracking_url,
    });

    const updatedWithItems = await getOrderWithItems(supabase, id);
    if (updatedWithItems && newStatus === 'shipped' && !wasShipped) {
      const profile = await getProfileById(supabase, order.user_id);
      if (profile) {
        await sendOrderShipped(
          updatedWithItems,
          profile.email ?? null,
          profile.phone ?? null
        );
      }
    }

    return NextResponse.json(updatedWithItems ?? order);
  } catch (e) {
    if (e instanceof Response) throw e;
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}
