import type { SupabaseClient } from '@supabase/supabase-js';
import type { AddressSnapshot } from '@/types/database';
import type { Order, OrderItem, OrderWithItems } from '@/types/database';

export async function createOrder(
  supabase: SupabaseClient,
  input: {
    user_id: string;
    address_snapshot: AddressSnapshot;
    total_amount_paise: number;
    razorpay_order_id: string;
    payment_status?: 'pending' | 'paid' | 'failed';
    order_status?: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  }
): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .insert({
      user_id: input.user_id,
      address_snapshot: input.address_snapshot,
      total_amount_paise: input.total_amount_paise,
      razorpay_order_id: input.razorpay_order_id,
      payment_status: input.payment_status ?? 'pending',
      order_status: input.order_status ?? 'pending',
    })
    .select()
    .single();
  if (error) throw error;
  return data as Order;
}

export async function createOrderItems(
  supabase: SupabaseClient,
  items: {
    order_id: string;
    product_id: string | null;
    product_name: string;
    unit_price_paise: number;
    quantity: number;
    line_total_paise: number;
  }[]
): Promise<OrderItem[]> {
  if (items.length === 0) return [];
  const { data, error } = await supabase.from('order_items').insert(items).select();
  if (error) throw error;
  return (data ?? []) as OrderItem[];
}

export async function updateOrderPayment(
  supabase: SupabaseClient,
  orderId: string,
  payment: {
    razorpay_payment_id: string;
    razorpay_signature: string;
    payment_status: 'paid';
    order_status: 'paid';
  }
): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .update({
      razorpay_payment_id: payment.razorpay_payment_id,
      razorpay_signature: payment.razorpay_signature,
      payment_status: payment.payment_status,
      order_status: payment.order_status,
    })
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data as Order;
}

export async function getOrderById(
  supabase: SupabaseClient,
  orderId: string
): Promise<Order | null> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('id', orderId)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Order;
}

export async function getOrderByRazorpayOrderId(
  supabase: SupabaseClient,
  razorpayOrderId: string
): Promise<Order | null> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('razorpay_order_id', razorpayOrderId)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Order;
}

export async function getOrdersByUserId(
  supabase: SupabaseClient,
  userId: string
): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function getOrderItemsByOrderId(
  supabase: SupabaseClient,
  orderId: string
): Promise<OrderItem[]> {
  const { data, error } = await supabase
    .from('order_items')
    .select('*')
    .eq('order_id', orderId);
  if (error) throw error;
  return (data ?? []) as OrderItem[];
}

export async function getOrderWithItems(
  supabase: SupabaseClient,
  orderId: string
): Promise<OrderWithItems | null> {
  const order = await getOrderById(supabase, orderId);
  if (!order) return null;
  const order_items = await getOrderItemsByOrderId(supabase, orderId);
  return { ...order, order_items };
}

export async function getOrdersForAdmin(supabase: SupabaseClient): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Order[];
}

export async function updateOrderStatus(
  supabase: SupabaseClient,
  orderId: string,
  update: {
    order_status?: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
    courier_name?: string | null;
    tracking_id?: string | null;
    tracking_url?: string | null;
  }
): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .update(update)
    .eq('id', orderId)
    .select()
    .single();
  if (error) throw error;
  return data as Order;
}
