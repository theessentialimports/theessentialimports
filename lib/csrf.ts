import { cookies } from 'next/headers';
import crypto from 'crypto';

// Double-submit cookie pattern (lightweight). For higher security you could tie to server store.
const CSRF_COOKIE = 'ti_csrf';
const COOKIE_OPTS: Parameters<ReturnType<typeof cookies>['set']>[2] = {
  path: '/',
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 60 * 60 * 6 // 6 hours
};

export function getOrCreateCsrfSecret(): string {
  const jar = cookies();
  let secret = jar.get(CSRF_COOKIE)?.value;
  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
    jar.set(CSRF_COOKIE, secret, COOKIE_OPTS);
  }
  return secret;
}

export function generateCsrfToken(): string {
  const secret = getOrCreateCsrfSecret();
  // Derive a token with HMAC so we don't expose secret directly.
  const salt = crypto.randomBytes(8).toString('hex');
  const hmac = crypto.createHmac('sha256', secret).update(salt).digest('hex');
  return `${salt}.${hmac}`;
}

export function verifyCsrfToken(token: string | undefined): boolean {
  if (!token) return false;
  const [salt, mac] = token.split('.');
  if (!salt || !mac) return false;
  const secret = cookies().get(CSRF_COOKIE)?.value;
  if (!secret) return false;
  const expected = crypto.createHmac('sha256', secret).update(salt).digest('hex');
  // Constant time compare
  return crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expected));
}

export function assertCsrf(token: string | undefined) {
  if (!verifyCsrfToken(token)) {
    throw new Error('Invalid CSRF token');
  }
}
