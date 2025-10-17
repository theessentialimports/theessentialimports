import { NextRequest, NextResponse } from 'next/server';

// Placeholder webhook endpoint. Real implementation will:
// 1. Read raw body (configure middleware if needed)
// 2. Verify Stripe signature header using STRIPE_WEBHOOK_SECRET
// 3. Parse event & update DraftOrder -> paid

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json({ ok: false, error: 'Webhook secret not configured' }, { status: 501 });
  }
  // For now just acknowledge receipt; no body parsing to avoid misleading logs.
  return NextResponse.json({ ok: true, message: 'Webhook placeholder' });
}
