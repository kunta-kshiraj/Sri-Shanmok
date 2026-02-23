import { CartView } from './CartView';

export default function CartPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Your cart</h1>
      <CartView />
    </div>
  );
}
