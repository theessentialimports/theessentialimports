import Link from 'next/link';
import { getCart } from '../../lib/cart';
import { getCurrentUser } from '../../lib/auth';
import { CheckoutCalculator } from '../../components/CheckoutCalculator';
import { AddressSelector } from '../../components/AddressSelector';
import { prisma } from '../../lib/prisma';
import React from 'react';
import { AddressAndTotals } from '../../components/AddressAndTotals';

// Removed inline AddressAndTotals component

export const metadata = { title: 'Checkout | theessentialImports' };

export default async function CheckoutPage() {
  const [cart, user] = await Promise.all([getCart(), getCurrentUser()]);
  let addresses: any[] = [];
  if (user) {
    addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  }
  const { items, subtotalCents } = cart;
  return (
    <div className="space-y-8">
      <header className="pt-2">
        <div className="inline-flex items-center gap-2 mb-1">
          <h1 className="font-display text-2xl md:text-3xl tracking-tight bg-gradient-to-r from-brand-accent/80 via-brand-dark to-brand-accent/80 bg-clip-text text-transparent">
            Checkout
          </h1>
          <span className="hidden sm:inline-block text-[9px] uppercase tracking-wide font-medium bg-brand-dark/90 text-brand-cream px-1.5 py-0.5 rounded">Secure</span>
        </div>
        <p className="text-xs md:text-sm text-brand-dark/60 max-w-prose">Review items, confirm shipping & tax, then pay.</p>
      </header>
      {!items.length && <p>Your cart is empty.</p>}
      {items.length > 0 && (
        <>
          <ul className="divide-y text-sm">
            {items.map((i: any) => (
              <li key={i.id} className="py-3 flex justify-between">
                <span>{i.product.name} × {i.quantity}</span>
                <span>${((i.product.priceCents * i.quantity) / 100).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <div className="flex justify-between font-semibold">
            <span>Cart Subtotal</span>
            <span>${(subtotalCents / 100).toFixed(2)}</span>
          </div>
          {/* Address-first workflow */}
          <AddressAndTotals userLoggedIn={!!user} addresses={addresses} />
          {/* Payment options placeholder removed per request */}
          <Link href="/" className="inline-block bg-brand-dark text-brand-cream px-5 py-2 rounded hover:bg-brand-accent transition">Return Home</Link>
        </>
      )}
    </div>
  );
}
