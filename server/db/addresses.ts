import type { SupabaseClient } from '@supabase/supabase-js';
import type { Address } from '@/types/database';

export async function getAddressesByUserId(
  supabase: SupabaseClient,
  userId: string
): Promise<Address[]> {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('user_id', userId)
    .order('is_default', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Address[];
}

export async function getAddressById(
  supabase: SupabaseClient,
  id: string
): Promise<Address | null> {
  const { data, error } = await supabase
    .from('addresses')
    .select('*')
    .eq('id', id)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Address;
}

export async function createAddress(
  supabase: SupabaseClient,
  input: {
    user_id: string;
    full_name?: string | null;
    phone?: string | null;
    line1: string;
    line2?: string | null;
    city: string;
    state: string;
    pincode: string;
    landmark?: string | null;
    is_default?: boolean;
  }
): Promise<Address> {
  const { data, error } = await supabase
    .from('addresses')
    .insert(input)
    .select()
    .single();
  if (error) throw error;
  return data as Address;
}

export async function updateAddress(
  supabase: SupabaseClient,
  id: string,
  input: Partial<{
    full_name: string | null;
    phone: string | null;
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    pincode: string;
    landmark: string | null;
    is_default: boolean;
  }>
): Promise<Address> {
  const { data, error } = await supabase
    .from('addresses')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Address;
}

export async function deleteAddress(
  supabase: SupabaseClient,
  id: string
): Promise<void> {
  const { error } = await supabase.from('addresses').delete().eq('id', id);
  if (error) throw error;
}
