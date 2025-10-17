import { addToCart, updateCartItem, removeCartItem } from '../lib/cart';
import { prisma } from '../lib/prisma';
import { readSessionId, ensureSessionId } from '../lib/session';

export async function AddToCartControl({ productId, compact = false }: { productId: number; compact?: boolean }) {
  // Ensure a session exists if we need to create an item
  const sessionId = readSessionId();
  let item: { id: number; quantity: number } | null = null;
  if (sessionId) {
    // Variant-unaware control assumes no variant: productVariantId IS NULL
    const found = await prisma.cartItem.findFirst({
      where: { sessionId, productId, productVariantId: null },
      select: { id: true, quantity: true }
    });
    if (found) item = found;
  }

  if (!item) {
    return (
      <form
  action={async () => { 'use server'; ensureSessionId(); await addToCart(productId, 1, undefined); }}
      >
        <button
          type="submit"
          className={compact ? 'text-xs px-2 py-1 rounded bg-brand-accent text-white hover:brightness-110' : 'text-xs px-3 py-1.5 rounded bg-brand-accent text-white hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-accent/40'}
        >Add to Cart</button>
      </form>
    );
  }

  const qty = item.quantity;
  return (
    <div className={compact ? 'flex items-center gap-1' : 'flex items-center gap-2'}>
      <form action={async () => { 'use server'; await updateCartItem(item!.id, qty - 1); }}>
        <button type="submit" aria-label="Decrease quantity" className="h-7 w-7 flex items-center justify-center rounded border border-brand-light/60 text-brand-dark hover:bg-brand-light/30 text-xs">−</button>
      </form>
      <div className="min-w-[2rem] text-center text-xs font-semibold text-brand-dark">{qty}</div>
  <form action={async () => { 'use server'; await addToCart(productId, 1, undefined); }}>
        <button type="submit" aria-label="Increase quantity" className="h-7 w-7 flex items-center justify-center rounded bg-brand-accent text-white hover:brightness-110 text-xs">+</button>
      </form>
      <form action={async () => { 'use server'; await removeCartItem(item!.id); }}>
        <button type="submit" aria-label="Remove from cart" className="ml-1 text-[10px] text-brand-dark/50 hover:text-brand-accent">×</button>
      </form>
    </div>
  );
}
