import { createHmac, timingSafeEqual } from 'crypto';

const COOKIE_NAME = 'sunspice_admin';
const TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'sunspice-default-admin-secret';
}

export function createAdminCookie(): { name: string; value: string; maxAge: number } {
  const payload = JSON.stringify({ admin: true, exp: Date.now() + TTL_MS });
  const sig = createHmac('sha256', getSecret()).update(payload).digest('hex');
  const value = Buffer.from(payload).toString('base64url') + '.' + sig;
  return {
    name: COOKIE_NAME,
    value,
    maxAge: TTL_MS / 1000,
  };
}

export function verifyAdminCookie(cookieValue: string | undefined): boolean {
  if (!cookieValue) return false;
  const dot = cookieValue.indexOf('.');
  if (dot === -1) return false;
  const payloadB64 = cookieValue.slice(0, dot);
  const sig = cookieValue.slice(dot + 1);
  try {
    const payloadStr = Buffer.from(payloadB64, 'base64url').toString();
    const payload = JSON.parse(payloadStr);
    const expectedSig = createHmac('sha256', getSecret()).update(payloadStr).digest('hex');
    if (sig.length !== expectedSig.length || !timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'))) return false;
    if (payload.exp && Date.now() > payload.exp) return false;
    return payload.admin === true;
  } catch {
    return false;
  }
}

export function getAdminCookieName(): string {
  return COOKIE_NAME;
}
