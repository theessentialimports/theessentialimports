import { CartSummary } from '../../components/CartSummary';
import Link from 'next/link';
import { getCart } from '../../lib/cart';

export const metadata = { title: 'Your Cart | theessentialImports' };

export default async function CartPage() {
  const { items } = await getCart();
  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl">Your Cart</h1>
      <CartSummary />
      {items.length > 0 && (
        <Link href="/checkout" className="inline-block bg-brand-accent text-white px-6 py-3 rounded-md shadow hover:bg-brand-dark transition">Proceed to Checkout</Link>
      )}
    </div>
  );
}
