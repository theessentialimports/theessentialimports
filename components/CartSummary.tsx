import { getCart, updateCartItem, removeCartItem } from '../lib/cart';
import { revalidatePath } from 'next/cache';

export async function CartSummary() {
  const { items, subtotalCents } = await getCart();
  if (!items.length) return <p className="py-8 text-brand-dark/70">Your cart is empty.</p>;
  return (
    <div className="space-y-6">
  {items.map((i: any) => (
        <form key={i.id} action={async (formData) => {
          'use server';
          const quantity = Number(formData.get('quantity')) || 1;
          await updateCartItem(i.id, quantity);
          revalidatePath('/cart');
        }} className="flex items-center justify-between gap-4 border-b pb-4">
          <div>
            <p className="font-medium text-brand-dark">{i.product.name}{i.productVariant ? ` – ${i.productVariant.label}` : ''}</p>
            <p className="text-sm text-brand-dark/60">${(((i.productVariant?.priceCents ?? i.product.priceCents))/100).toFixed(2)} × {i.quantity}</p>
            <button formAction={async () => { 'use server'; await removeCartItem(i.id); }} className="text-xs text-red-600 mt-1 hover:underline">Remove</button>
          </div>
          <div className="flex items-center gap-2">
            <input name="quantity" type="number" min={1} defaultValue={i.quantity} className="w-16 border rounded px-2 py-1 text-sm" />
            <button type="submit" className="text-xs bg-brand-dark text-brand-cream px-3 py-1 rounded hover:bg-brand-accent transition">Update</button>
          </div>
        </form>
      ))}
      <div className="flex justify-between font-semibold text-brand-dark">
        <span>Subtotal</span>
        <span>${(subtotalCents / 100).toFixed(2)}</span>
      </div>
    </div>
  );
}
