'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

/**
 * Handles magic-link redirect from Supabase email.
 * Supabase sends the user here with hash params; the client picks up the session and we redirect.
 */
function AuthCallbackInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'ok' | 'error'>('loading');

  useEffect(() => {
    const supabase = createClient();
    // Give Supabase a moment to process hash params from the URL
    const t = setTimeout(() => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session) {
          setStatus('ok');
          const redirectTo = searchParams.get('redirect_to') || searchParams.get('redirect') || '/';
          window.location.href = redirectTo;
        } else {
          setStatus('error');
          setTimeout(() => router.push('/auth'), 2000);
        }
      });
    }, 100);
    return () => clearTimeout(t);
  }, [router, searchParams]);

  if (status === 'ok') return <p className="p-8 text-center text-gray-600">Signing you in...</p>;
  if (status === 'error') return <p className="p-8 text-center text-gray-600">Invalid or expired link. Redirecting to login...</p>;
  return <p className="p-8 text-center text-gray-600">Loading...</p>;
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-gray-600">Loading...</p>}>
      <AuthCallbackInner />
    </Suspense>
  );
}
