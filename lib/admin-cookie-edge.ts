/**
 * Edge-compatible admin cookie verification (for middleware).
 * Uses Web Crypto API; do not use Node's crypto here.
 */

const COOKIE_NAME = 'sunspice_admin';

function getSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || 'sunspice-default-admin-secret';
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function verifyAdminCookie(cookieValue: string | undefined): Promise<boolean> {
  if (!cookieValue) return false;
  const dot = cookieValue.indexOf('.');
  if (dot === -1) return false;
  const payloadB64 = cookieValue.slice(0, dot);
  const sigHex = cookieValue.slice(dot + 1);
  try {
    let b64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/');
    const pad = b64.length % 4;
    if (pad) b64 += '='.repeat(4 - pad);
    const payloadStr = atob(b64);
    const payload = JSON.parse(payloadStr);
    if (payload.exp && Date.now() > payload.exp) return false;
    if (payload.admin !== true) return false;

    const secret = getSecret();
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(payloadStr)
    );
    const expectedHex = bytesToHex(new Uint8Array(sig));
    if (sigHex.length !== expectedHex.length) return false;
    let match = 0;
    for (let i = 0; i < sigHex.length; i++) {
      match |= sigHex.charCodeAt(i) ^ expectedHex.charCodeAt(i);
    }
    return match === 0;
  } catch {
    return false;
  }
}

export function getAdminCookieName(): string {
  return COOKIE_NAME;
}
