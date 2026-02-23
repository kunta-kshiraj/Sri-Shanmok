import { redirect } from 'next/navigation';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getCurrentUser } from '@/lib/auth';
import { getAddressesByUserId } from '@/server/db/addresses';
import { CheckoutForm } from './CheckoutForm';

export default async function CheckoutPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth?redirect=/checkout');
  }
  const supabase = await createServerSupabaseClient();
  const addresses = await getAddressesByUserId(supabase, user.id);
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
      <CheckoutForm addresses={addresses} />
    </div>
  );
}
