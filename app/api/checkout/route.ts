import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { getCart } from '../../../lib/cart';

export async function POST() {
  const { items, subtotalCents } = await getCart();
  if (!items.length) return NextResponse.json({ error: 'Cart empty' }, { status: 400 });
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return NextResponse.json({ error: 'Stripe not configured' }, { status: 500 });
  const stripe = new Stripe(key, { apiVersion: '2023-10-16' });
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
  line_items: items.map((i: any) => ({
      quantity: i.quantity,
      price_data: {
        currency: 'usd',
        unit_amount: i.product.priceCents,
        product_data: { name: i.product.name }
      }
    })),
    success_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/checkout?success=1`,
    cancel_url: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/checkout?canceled=1`
  });
  return NextResponse.json({ id: session.id, url: session.url, amount: subtotalCents });
}
