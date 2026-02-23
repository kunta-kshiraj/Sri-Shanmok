/**
 * Seed script: Run with `npm run db:seed`
 * Requires SUPABASE_SERVICE_ROLE_KEY and NEXT_PUBLIC_SUPABASE_URL in env (e.g. .env.local)
 * Creates initial products: Turmeric Powder, Mirchi Powder (with placeholder image URLs).
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

const products = [
  {
    name: 'Turmeric Powder',
    slug: 'turmeric-powder',
    description: 'Premium quality turmeric powder, naturally sourced. Ideal for cooking and traditional use.',
    price_inr: 35000, // ₹350.00 in paise
    quantity_label: '500g',
    image_urls: [],
    stock_quantity: 100,
    is_out_of_stock: false,
  },
  {
    name: 'Mirchi Powder',
    slug: 'mirchi-powder',
    description: 'Fine red chilli powder with a balanced heat. Perfect for curries and masalas.',
    price_inr: 28000, // ₹280.00 in paise
    quantity_label: '500g',
    image_urls: [],
    stock_quantity: 100,
    is_out_of_stock: false,
  },
];

async function seed() {
  for (const p of products) {
    const { data, error } = await supabase
      .from('products')
      .upsert(
        { ...p, updated_at: new Date().toISOString() },
        { onConflict: 'slug' }
      )
      .select()
      .single();
    if (error) {
      console.error('Error seeding product:', p.slug, error);
      throw error;
    }
    console.log('Seeded:', data?.name);
  }
  console.log('Seed complete.');
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
