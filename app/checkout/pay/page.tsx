import Link from 'next/link';
import { getCart } from '../../../lib/cart';
import { getCurrentUser } from '../../../lib/auth';
import PaymentMethods from '../../../components/PaymentMethods';
import { prisma } from '../../../lib/prisma';
import BillingAddressForm from '../../../components/BillingAddressForm';
import { computeShipping } from '../../../lib/shipping';
import { computeTaxes, sumTaxCents } from '../../../lib/tax';

export const metadata = { title: 'Payment | theessentialImports' };

export default async function PaymentPage() {
  const [cart, user] = await Promise.all([getCart(), getCurrentUser()]);
  let shippingAddress: any | null = null;
  if (user) {
    shippingAddress = await prisma.address.findFirst({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  }
  const { items, subtotalCents } = cart;
  // Derive province from shipping address (if any) for estimates
  const province = shippingAddress?.province || shippingAddress?.state; // compatibility if schema differs
  const shippingQuote = computeShipping(subtotalCents, province);
  const taxLines = computeTaxes(subtotalCents, province);
  const taxTotal = sumTaxCents(taxLines);
  const grandTotalCents = subtotalCents + shippingQuote.totalCents + taxTotal;
  return (
    <div className="max-w-3xl mx-auto py-10 space-y-8">
  <h1 className="font-display text-3xl tracking-tight">Payment</h1>
      {!items.length && <p className="text-sm text-brand-dark/70">Your cart is empty. <Link href="/" className="underline">Go back</Link></p>}
      {items.length>0 && (
        <>
          <div className="border rounded-lg bg-white shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b bg-brand-light/20 flex items-center justify-between">
              <span className="text-sm font-medium">Order Summary</span>
              <span className="text-sm font-semibold">${(grandTotalCents/100).toFixed(2)}</span>
            </div>
            <ul className="divide-y text-sm">
              {items.map((i:any)=> {
                const unitPrice = i.productVariant ? i.productVariant.priceCents : i.product.priceCents;
                const lineTotal = (unitPrice * i.quantity) / 100;
                const variantLabel = i.productVariant ? ` (${i.productVariant.label})` : '';
                return (
                  <li key={i.id} className="px-6 py-3 flex justify-between">
                    <span>{i.product.name}{variantLabel} × {i.quantity}</span>
                    <span>${lineTotal.toFixed(2)}</span>
                  </li>
                );
              })}
            </ul>
            <div className="px-6 pt-4 pb-2 space-y-1 text-xs">
              <div className="flex justify-between"><span className="text-brand-dark/70">Subtotal</span><span>${(subtotalCents/100).toFixed(2)}</span></div>
              <div className="flex justify-between"><span className="text-brand-dark/70">Shipping{shippingQuote.free && ' (Free)'}</span><span>${(shippingQuote.totalCents/100).toFixed(2)}</span></div>
              {taxLines.map(t => (
                <div key={t.label} className="flex justify-between"><span className="text-brand-dark/70">{t.label}</span><span>${(t.amountCents/100).toFixed(2)}</span></div>
              ))}
              <div className="flex justify-between font-semibold pt-1 border-t mt-1"><span>Total</span><span>${(grandTotalCents/100).toFixed(2)}</span></div>
            </div>
            <div className="px-6 py-3 text-[11px] text-brand-dark/60 bg-brand-light/10">Estimates based on selected province; final amounts confirmed at payment.</div>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <PaymentMethods />
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Billing Address</h2>
                <BillingAddressForm shippingAddress={shippingAddress || undefined} />
              </div>
              <div className="pt-4">
                <button className="w-full md:w-auto px-6 py-3 rounded-md bg-brand-accent text-white font-medium text-sm shadow-sm hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40">Confirm & Pay</button>
              </div>
            </div>
            <div className="space-y-6">
              <div className="p-5 border rounded-lg bg-white shadow-sm">
                <h3 className="font-semibold mb-3 text-sm">Why Safe?</h3>
                <ul className="text-[11px] space-y-2 text-brand-dark/70 list-disc pl-4">
                  <li>Encrypted payments</li>
                  <li>No card stored on our servers</li>
                  <li>Secure TLS connection</li>
                </ul>
              </div>
              <div className="p-5 border rounded-lg bg-white shadow-sm">
                <h3 className="font-semibold mb-3 text-sm">Next Steps</h3>
                <ol className="text-[11px] space-y-2 list-decimal pl-4 text-brand-dark/70">
                  <li>Enter payment information</li>
                  <li>Review order</li>
                  <li>Receive confirmation email</li>
                </ol>
              </div>
            </div>
          </div>
          <Link href="/checkout" className="inline-block text-xs text-brand-dark/60 underline">Return to checkout</Link>
        </>
      )}
    </div>
  );
}

