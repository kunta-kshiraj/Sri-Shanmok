'use client';

import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';

type MainTab = 'phone' | 'email';
type EmailSubTab = 'login' | 'signup';

function AuthForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get('redirect') ?? '/';
  const openSignup = searchParams.get('signup') === '1';
  const [mainTab, setMainTab] = useState<MainTab>(openSignup ? 'email' : 'email');
  const [emailSubTab, setEmailSubTab] = useState<EmailSubTab>(openSignup ? 'signup' : 'login');

  // Phone OTP
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Email (login / create account)
  const [fullName, setFullName] = useState('');
  const [signupPhone, setSignupPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const supabase = createClient();

  /** Check if user has admin role (client-side so session is already available). */
  async function getRedirectAfterLogin(defaultRedirect: string, userId?: string): Promise<string> {
    const id = userId ?? (await supabase.auth.getUser()).data.user?.id;
    if (!id) {
      console.log('[Auth] After login — no user id, redirect:', defaultRedirect);
      return defaultRedirect;
    }
    const { data: profile, error } = await supabase.from('profiles').select('role').eq('id', id).single();
    const role = profile?.role ?? null;
    const isAdmin = role?.toLowerCase() === 'admin';
    const target = isAdmin ? '/admin/products' : defaultRedirect;
    console.log('[Auth] After login — user id:', id.slice(0, 8) + '…', '| profile role:', role ?? '(none/error)', '| redirect:', target);
    if (error) {
      console.warn('[Auth] Profile fetch error:', error.message, error.code);
    }
    if (isAdmin) return '/admin/products';
    return defaultRedirect;
  }

  const EyeIcon = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
  const EyeOffIcon = ({ className }: { className?: string }) => (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

  // —— Phone: send OTP (requires Twilio/SMS configured in Supabase) ——
  async function sendOtp() {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.startsWith('+') ? phone : `+91${phone.replace(/\D/g, '')}`,
        options: { channel: 'sms' },
      });
      if (error) throw error;
      toast.success('OTP sent to your phone');
      setOtpSent(true);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to send OTP';
      if (/phone|provider|sms|unsupported/i.test(msg)) {
        toast.error('Phone OTP is not set up. Please use Email to create account or login.');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  }

  // —— Phone: verify OTP ——
  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!otp.trim()) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        phone: phone.startsWith('+') ? phone : `+91${phone.replace(/\D/g, '')}`,
        token: otp.trim(),
        type: 'sms',
      });
      if (error) throw error;
      toast.success('Signed in successfully');
      window.location.href = await getRedirectAfterLogin(redirect, data.user?.id);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  }

  // —— Email: login (email + password) ——
  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      toast.success('Signed in successfully');
      window.location.href = await getRedirectAfterLogin(redirect, data.user?.id);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  // —— Email: create account (full name + email + password) ——
  async function handleEmailSignup(e: React.FormEvent) {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      toast.error('Password should be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      const phoneValue = signupPhone.trim() ? (signupPhone.startsWith('+') ? signupPhone : `+91${signupPhone.replace(/\D/g, '')}`) : undefined;
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: fullName.trim() || undefined,
            phone: phoneValue,
          },
        },
      });
      if (error) throw error;
      if (data.session) {
        toast.success('Account created. You are now signed in.');
        window.location.href = await getRedirectAfterLogin(redirect, data.user?.id);
      } else {
        toast.success('Account created. Please check your email to confirm, then login here.');
        setEmailSubTab('login');
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Sign up failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="card p-6">
        <h1 className="text-2xl font-semibold text-gray-900">Login</h1>
        <p className="mt-1 text-sm text-gray-500">
          Sign in with email (create account or login). Phone OTP available if configured.
        </p>

        <div className="mt-6 flex rounded-lg border border-gray-200 bg-gray-50 p-1">
          <button
            type="button"
            onClick={() => setMainTab('email')}
            className={`flex-1 rounded-md py-2 text-sm font-medium ${mainTab === 'email' ? 'bg-white text-spice-700 shadow' : 'text-gray-600'}`}
          >
            Email
          </button>
          <button
            type="button"
            onClick={() => {
              setMainTab('phone');
              setOtpSent(false);
              setOtp('');
            }}
            className={`flex-1 rounded-md py-2 text-sm font-medium ${mainTab === 'phone' ? 'bg-white text-spice-700 shadow' : 'text-gray-600'}`}
          >
            Phone OTP
          </button>
        </div>
        {mainTab === 'phone' && (
          <p className="mt-2 text-xs text-amber-700 bg-amber-50 rounded px-2 py-1.5">
            Phone OTP requires an SMS provider (e.g. Twilio) in Supabase. If you see an error, use <strong>Email</strong> to create account or login.
          </p>
        )}

        {/* —— Phone: OTP flow —— */}
        {mainTab === 'phone' && (
          <form
            onSubmit={otpSent ? verifyOtp : (e) => { e.preventDefault(); sendOtp(); }}
            className="mt-6 space-y-4"
          >
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone number</label>
              <input
                id="phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="9876543210"
                className="input-field mt-1"
                required
                disabled={otpSent}
              />
            </div>
            {otpSent && (
              <div>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700">OTP</label>
                <input
                  id="otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="input-field mt-1"
                  required
                />
              </div>
            )}
            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? 'Please wait...' : otpSent ? 'Verify OTP' : 'Send OTP'}
            </button>
          </form>
        )}

        {/* —— Email: login or create account —— */}
        {mainTab === 'email' && (
          <>
            <p className="mt-4 text-sm text-gray-600">
              New user? <button type="button" onClick={() => setEmailSubTab('signup')} className="font-medium text-spice-600 hover:underline">Create an account</button>
              {' '}· Already have an account? <button type="button" onClick={() => setEmailSubTab('login')} className="font-medium text-spice-600 hover:underline">Login</button>
            </p>
            <div className="mt-3 flex gap-2 rounded-lg border border-gray-200 bg-gray-50 p-1">
              <button
                type="button"
                onClick={() => setEmailSubTab('login')}
                className={`flex-1 rounded-md py-2 text-sm font-medium ${emailSubTab === 'login' ? 'bg-white text-spice-700 shadow' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => setEmailSubTab('signup')}
                className={`flex-1 rounded-md py-2 text-sm font-medium ${emailSubTab === 'signup' ? 'bg-white text-spice-700 shadow' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                Create account
              </button>
            </div>

            {emailSubTab === 'login' ? (
              <form onSubmit={handleEmailLogin} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="email-login" className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    id="email-login"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field mt-1"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="password-login" className="block text-sm font-medium text-gray-700">Password</label>
                  <div className="relative mt-1">
                    <input
                      id="password-login"
                      type={showLoginPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pr-10 w-full"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-gray-700"
                      aria-label={showLoginPassword ? 'Hide password' : 'Show password'}
                    >
                      {showLoginPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Signing in...' : 'Login'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleEmailSignup} className="mt-6 space-y-4">
                <p className="text-sm text-gray-600">Create an account with your email and password. You’ll use the same to login next time.</p>
                <div>
                  <label htmlFor="fullname" className="block text-sm font-medium text-gray-700">Full name</label>
                  <input
                    id="fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="input-field mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="phone-signup" className="block text-sm font-medium text-gray-700">Phone number</label>
                  <input
                    id="phone-signup"
                    type="tel"
                    value={signupPhone}
                    onChange={(e) => setSignupPhone(e.target.value)}
                    placeholder="9876543210"
                    className="input-field mt-1"
                  />
                </div>
                <div>
                  <label htmlFor="email-signup" className="block text-sm font-medium text-gray-700">Email</label>
                  <input
                    id="email-signup"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="input-field mt-1"
                    required
                  />
                </div>
                <div>
                  <label htmlFor="password-signup" className="block text-sm font-medium text-gray-700">Password</label>
                  <div className="relative mt-1">
                    <input
                      id="password-signup"
                      type={showSignupPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="input-field pr-10 w-full"
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowSignupPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-gray-700"
                      aria-label={showSignupPassword ? 'Hide password' : 'Show password'}
                    >
                      {showSignupPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>
                <div>
                  <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">Confirm password</label>
                  <div className="relative mt-1">
                    <input
                      id="confirm-password"
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Same as above"
                      className="input-field pr-10 w-full"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((v) => !v)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-500 hover:text-gray-700"
                      aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                    >
                      {showConfirmPassword ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full">
                  {loading ? 'Creating account...' : 'Create account'}
                </button>
              </form>
            )}
          </>
        )}

        <p className="mt-6 text-center text-sm text-gray-500">
          <Link href="/" className="text-spice-600 hover:underline">Back to home</Link>
        </p>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-md px-4 py-12 text-center text-gray-500">Loading...</div>}>
      <AuthForm />
    </Suspense>
  );
}
