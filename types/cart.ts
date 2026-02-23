export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  pricePaise: number;
  quantityLabel?: string | null; // e.g. "500g" for display
  quantity: number;
  imageUrl?: string;
}

export const CART_STORAGE_KEY = 'sunspice_cart';
