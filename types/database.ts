export type ProfileRole = 'user' | 'admin';

export interface Profile {
  id: string;
  role: ProfileRole;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  full_name: string | null;
  phone: string | null;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
  landmark: string | null;
  is_default: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price_inr: number; // paise
  quantity_label: string | null; // e.g. "500g", "1 kg" — displayed as ₹X / quantity_label
  image_urls: string[];
  stock_quantity: number;
  is_out_of_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  address_snapshot: AddressSnapshot;
  total_amount_paise: number;
  payment_status: 'pending' | 'paid' | 'failed';
  order_status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  razorpay_signature: string | null;
  courier_name: string | null;
  tracking_id: string | null;
  tracking_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name: string;
  unit_price_paise: number;
  quantity: number;
  line_total_paise: number;
  created_at: string;
}

export interface AddressSnapshot {
  full_name?: string;
  phone?: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  landmark?: string;
}

export interface OrderWithItems extends Order {
  order_items: OrderItem[];
}
