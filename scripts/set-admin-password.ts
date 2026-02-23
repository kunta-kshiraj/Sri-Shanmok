/**
 * One-time script: set password for an admin user without sending email.
 * Uses Supabase Service Role (Auth Admin API). No rate limit.
 *
 * Usage (pick one):
 *   npx tsx scripts/set-admin-password.ts <admin-email> <new-password>
 *   ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=yourpass npx tsx scripts/set-admin-password.ts
 *
 * Requires in .env.local or environment:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 */

import { readFileSync } from 'fs';
import { resolve } from 'path';
import { createClient } from '@supabase/supabase-js';

// Load .env.local if present (so you don't have to export vars)
try {
  const envPath = resolve(process.cwd(), '.env.local');
  const content = readFileSync(envPath, 'utf8');
  for (const line of content.split('\n')) {
    const match = line.match(/^([^#=]+)=(.*)$/);
    if (match) process.env[match[1].trim()] = match[2].trim().replace(/^["']|["']$/g, '');
  }
} catch {
  // ignore
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
const email = process.env.ADMIN_EMAIL || process.argv[2];
const newPassword = process.env.ADMIN_PASSWORD || process.argv[3];

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

if (!email || !newPassword) {
  console.error('Usage: npx tsx scripts/set-admin-password.ts <admin-email> <new-password>');
  console.error('   or: ADMIN_EMAIL=... ADMIN_PASSWORD=... npx tsx scripts/set-admin-password.ts');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  const { data: users, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error('Failed to list users:', listError.message);
    process.exit(1);
  }
  const user = users.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (!user) {
    console.error('No user found with email:', email);
    process.exit(1);
  }

  const { error } = await supabase.auth.admin.updateUserById(user.id, { password: newPassword });
  if (error) {
    console.error('Failed to set password:', error.message);
    process.exit(1);
  }

  console.log('Password updated successfully for:', email);
  console.log('You can now log in at /admin/login with this email and the new password.');
}

main();
