import { NextRequest, NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireUser } from '@/lib/auth';
import { createAddress } from '@/server/db/addresses';

export async function POST(request: NextRequest) {
  try {
    const user = await requireUser();
    const body = await request.json();
    const { full_name, phone, line1, line2, city, state, pincode, landmark, is_default } = body;
    if (!line1 || !city || !state || !pincode) {
      return NextResponse.json({ error: 'line1, city, state, pincode required' }, { status: 400 });
    }
    const supabase = await createServerSupabaseClient();
    const address = await createAddress(supabase, {
      user_id: user.id,
      full_name: full_name ?? null,
      phone: phone ?? null,
      line1,
      line2: line2 ?? null,
      city,
      state,
      pincode,
      landmark: landmark ?? null,
      is_default: Boolean(is_default),
    });
    return NextResponse.json(address);
  } catch (e) {
    if (e instanceof Response) throw e;
    return NextResponse.json({ error: 'Failed to save address' }, { status: 500 });
  }
}
