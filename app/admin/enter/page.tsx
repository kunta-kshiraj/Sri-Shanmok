import { redirect } from 'next/navigation';

const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD || 'admin123').trim();

/**
 * Backup login: open this URL with your admin password.
 * Redirects to the API route that sets the cookie (cookies can only be set in Route Handlers).
 * Example: http://localhost:3001/admin/enter?key=admin123
 */
export default async function AdminEnterPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const { key } = await searchParams;
  if (!key?.trim()) {
    redirect('/admin/login?error=1');
  }
  if (key.trim() !== ADMIN_PASSWORD) {
    redirect('/admin/login?error=1');
  }
  redirect('/api/admin/enter?key=' + encodeURIComponent(key.trim()));
}
