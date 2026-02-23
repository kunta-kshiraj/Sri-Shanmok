import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import { getProductsByIds } from '@/server/db/products';
import { createOrder } from '@/server/db/orders';
import { getRazorpayInstance } from '@/lib/razorpay';
import type { AddressSnapshot } from '@/types/database';

interface CartLine {
  productId: string;
  quantity: number;
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const supabase = await createServerSupabaseClient();
    const body = await request.json();
    const { cart, address } = body as {
      cart: CartLine[];
      address: AddressSnapshot;
    };
    if (!cart?.length || !address?.line1 || !address?.city || !address?.state || !address?.pincode) {
      return NextResponse.json(
        { error: 'Cart and full address required' },
        { status: 400 }
      );
    }
    const productIds = Array.from(new Set(cart.map((c) => c.productId)));
    const products = await getProductsByIds(supabase, productIds);
    const productMap = new Map(products.map((p) => [p.id, p]));
    let totalPaise = 0;
    const lines: { product_id: string; product_name: string; unit_price_paise: number; quantity: number; line_total_paise: number }[] = [];
    for (const line of cart) {
      const product = productMap.get(line.productId);
      if (!product || line.quantity < 1) continue;
      if (product.is_out_of_stock) {
        return NextResponse.json(
          { error: `${product.name} is out of stock` },
          { status: 400 }
        );
      }
      const qty = Math.min(line.quantity, product.stock_quantity || 999);
      const lineTotal = product.price_inr * qty;
      totalPaise += lineTotal;
      lines.push({
        product_id: product.id,
        product_name: product.name,
        unit_price_paise: product.price_inr,
        quantity: qty,
        line_total_paise: lineTotal,
      });
    }
    if (totalPaise <= 0) {
      return NextResponse.json({ error: 'Invalid cart total' }, { status: 400 });
    }

    const razorpay = getRazorpayInstance();
    if (!razorpay) {
      return NextResponse.json(
        { error: 'Payment not configured' },
        { status: 503 }
      );
    }

    const options = {
      amount: totalPaise,
      currency: 'INR',
      receipt: `sunspice-${Date.now()}`,
    };
    const razorpayOrder = await razorpay.orders.create(options);

    const order = await createOrder(supabase, {
      user_id: user.id,
      address_snapshot: address,
      total_amount_paise: totalPaise,
      razorpay_order_id: razorpayOrder.id,
      payment_status: 'pending',
      order_status: 'pending',
    });

    await supabase.from('order_items').insert(
      lines.map((l) => ({
        order_id: order.id,
        product_id: l.product_id,
        product_name: l.product_name,
        unit_price_paise: l.unit_price_paise,
        quantity: l.quantity,
        line_total_paise: l.line_total_paise,
      }))
    );

    return NextResponse.json({
      orderId: order.id,
      razorpayOrderId: razorpayOrder.id,
      amount: totalPaise,
      currency: 'INR',
    });
  } catch (e) {
    if (e instanceof Response) throw e;
    console.error('Create order error:', e);
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Server error' },
      { status: 500 }
    );
  }
}
