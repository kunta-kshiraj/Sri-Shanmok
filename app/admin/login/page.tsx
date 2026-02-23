import Link from 'next/link';
import { loginAdmin } from './actions';

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const hasError = error === '1';
  const notAdmin = error === '2';

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="card w-full max-w-md p-6">
        <h1 className="text-2xl font-semibold text-gray-900">Admin Login</h1>
        <p className="mt-1 text-sm text-gray-500">Sun Spice Co — default credentials or any account with admin role.</p>

        <form action={loginAdmin} className="mt-6 space-y-4">
          {notAdmin && (
            <p className="rounded bg-amber-50 px-3 py-2 text-sm text-amber-800">
              This account does not have admin access. Use an account with admin role or the default credentials below.
            </p>
          )}
          {hasError && !notAdmin && (
            <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              Invalid email or password.
            </p>
          )}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue="admin@sunspice.co"
              className="input-field mt-1"
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              defaultValue=""
              className="input-field mt-1"
              required
              autoComplete="current-password"
            />
          </div>
          <button type="submit" className="btn-primary w-full">
            Sign in
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-500">
          Default: <strong>admin@sunspice.co</strong> / <strong>admin123</strong>
        </p>
        <p className="mt-2 text-center text-xs text-gray-500">
          If the form doesn’t work, open this link in your browser:{' '}
          <a href="/admin/enter?key=admin123" className="text-spice-600 hover:underline break-all">
            /admin/enter?key=admin123
          </a>
        </p>
        <p className="mt-2 text-center text-sm text-gray-500">
          <Link href="/" className="text-spice-600 hover:underline">
            Back to store
          </Link>
        </p>
      </div>
    </div>
  );
}
