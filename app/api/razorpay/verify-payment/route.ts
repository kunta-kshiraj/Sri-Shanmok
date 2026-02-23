import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import { verifyPaymentSignature } from '@/lib/razorpay';
import { getOrderByRazorpayOrderId, updateOrderPayment, getOrderWithItems } from '@/server/db/orders';
import { getProfileById } from '@/server/db/profiles';
import { sendOrderConfirmation } from '@/server/notifications/order-notifications';

export async function POST(request: NextRequest) {
  try {
    await requireUser();
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        { error: 'Missing payment details' },
        { status: 400 }
      );
    }

    const valid = verifyPaymentSignature(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );
    if (!valid) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const supabase = await createServerSupabaseClient();
    const order = await getOrderByRazorpayOrderId(supabase, razorpay_order_id);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    await updateOrderPayment(supabase, order.id, {
      razorpay_payment_id,
      razorpay_signature,
      payment_status: 'paid',
      order_status: 'paid',
    });

    const orderWithItems = await getOrderWithItems(supabase, order.id);
    const profile = orderWithItems ? await getProfileById(supabase, order.user_id) : null;
    if (orderWithItems && profile) {
      await sendOrderConfirmation(
        orderWithItems,
        profile.email ?? null,
        profile.phone ?? null
      );
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
    });
  } catch (e) {
    if (e instanceof Response) throw e;
    console.error('Verify payment error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Server error' },
      { status: 500 }
    );
  }
}
