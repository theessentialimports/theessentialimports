import { cookies } from 'next/headers';

const SESSION_COOKIE = 'ti_session';
const COOKIE_OPTIONS: Parameters<ReturnType<typeof cookies>['set']>[2] = {
  path: '/',
  httpOnly: true,
  sameSite: 'strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 60 * 60 * 24 * 30
};

// Read session id only (never creates). Safe to call during any render.
export function readSessionId(): string | undefined {
  return cookies().get(SESSION_COOKIE)?.value;
}

// Create a session id if missing (MUST only be called inside a server action or route).
export function ensureSessionId(): string {
  const store = cookies();
  let session = store.get(SESSION_COOKIE)?.value;
  if (!session) {
    session = crypto.randomUUID();
    store.set(SESSION_COOKIE, session, COOKIE_OPTIONS);
  }
  return session;
}
