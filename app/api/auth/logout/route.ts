import { NextResponse } from 'next/server';
import { clearUserCookie } from '../../../../lib/auth';
import { clearSessionCart } from '../../../../lib/cart';

export async function POST() {
  clearUserCookie();
  // Clear any guest session cart (user-specific cart remains tied to userId)
  await clearSessionCart();
  return NextResponse.json({ ok: true });
}
