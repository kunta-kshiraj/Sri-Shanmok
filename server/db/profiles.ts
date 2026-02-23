import type { SupabaseClient } from '@supabase/supabase-js';
import type { Profile } from '@/types/database';

export async function getProfileById(
  supabase: SupabaseClient,
  id: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) {
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data as Profile;
}

export async function updateProfile(
  supabase: SupabaseClient,
  id: string,
  input: Partial<{ full_name: string | null; email: string | null; phone: string | null }>
): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .update(input)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data as Profile;
}
