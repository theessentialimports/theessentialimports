'use server';
import { prisma } from './prisma';
import { readSessionId, ensureSessionId } from './session';
import { readUserId } from './auth';
import { revalidatePath } from 'next/cache';
import { logger } from './logger';

export async function getCart() {
  const userId = readUserId();
  const sessionId = readSessionId();
  const where: any = userId ? { userId } : sessionId ? { sessionId } : null;
  if (!where) return { items: [], subtotalCents: 0 };
  const items = await prisma.cartItem.findMany({
    where,
    include: { product: true, productVariant: true },
    orderBy: { createdAt: 'asc' }
  });
  const subtotalCents = items.reduce((sum: number, i: typeof items[number]) => {
    const unitPrice = i.productVariant ? i.productVariant.priceCents : i.product.priceCents;
    return sum + unitPrice * i.quantity;
  }, 0);
  return { items, subtotalCents };
}

export async function addToCart(productId: number, quantity = 1, productVariantId?: number) {
  const userId = readUserId();
  const sessionId = userId ? undefined : ensureSessionId();
  logger.info('cart.addToCart.request', { productId, quantity, productVariantId, userId, sessionId });
  const whereClause: any = {
    productId,
    productVariantId: productVariantId ?? null,
    ...(userId ? { userId } : { sessionId })
  };
  const existing = await prisma.cartItem.findFirst({ where: whereClause });
  logger.debug('cart.addToCart.existing', { id: existing?.id });
  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: { increment: quantity } }
    });
    logger.info('cart.addToCart.updated', { id: existing.id, quantityDelta: quantity });
  } else {
    await prisma.cartItem.create({
      data: { productId, productVariantId: productVariantId ?? null, quantity, userId: userId ?? undefined, sessionId: sessionId ?? undefined }
    });
    logger.info('cart.addToCart.created', { productId, productVariantId });
  }
  // Revalidate key pages where cart indicator might appear
  revalidatePath('/cart');
  revalidatePath('/');
  revalidatePath('/categories');
  revalidatePath('/profile');
}

export async function updateCartItem(id: number, quantity: number) {
  if (quantity <= 0) return removeCartItem(id);
  await prisma.cartItem.update({ where: { id }, data: { quantity } });
  revalidatePath('/cart');
  revalidatePath('/');
  revalidatePath('/categories');
  revalidatePath('/profile');
}

export async function removeCartItem(id: number) {
  await prisma.cartItem.delete({ where: { id } });
  revalidatePath('/cart');
  revalidatePath('/');
  revalidatePath('/categories');
  revalidatePath('/profile');
}

export async function getCartCount() {
  const userId = readUserId();
  const sessionId = readSessionId();
  const where: any = userId ? { userId } : sessionId ? { sessionId } : null;
  if (!where) return 0;
  const result = await prisma.cartItem.aggregate({
    where,
    _sum: { quantity: true }
  });
  return result._sum.quantity || 0;
}

// Merge guest cart (sessionId) into user cart after login.
export async function migrateSessionCartToUser(userId: string) {
  const sessionId = readSessionId();
  if (!sessionId) return;
  const sessionItems = await prisma.cartItem.findMany({ where: { sessionId } });
  for (const item of sessionItems) {
    const existing = await prisma.cartItem.findFirst({
      where: { userId, productId: item.productId, productVariantId: item.productVariantId }
    });
    if (existing) {
      await prisma.cartItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + item.quantity }
      });
      await prisma.cartItem.delete({ where: { id: item.id } });
    } else {
      await prisma.cartItem.update({
        where: { id: item.id },
        data: { userId, sessionId: null }
      });
    }
  }
  logger.info('cart.migrateSessionCartToUser.complete', { migrated: sessionItems.length });
  revalidatePath('/cart');
  revalidatePath('/');
  revalidatePath('/categories');
  revalidatePath('/profile');
}

// Clear user or session cart on logout semantics (here we clear session cart cookie only; DB cart tied to user persists).
export async function clearSessionCart() {
  const sessionId = readSessionId();
  if (!sessionId) return;
  await prisma.cartItem.deleteMany({ where: { sessionId } });
  logger.info('cart.clearSessionCart', { sessionId });
  revalidatePath('/cart');
  revalidatePath('/');
  revalidatePath('/categories');
  revalidatePath('/profile');
}
