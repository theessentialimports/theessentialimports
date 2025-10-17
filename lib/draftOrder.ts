import { prisma } from './prisma';
import { getCart } from './cart';
import { readSessionId } from './session';
import crypto from 'crypto';
import { getCurrentUser } from './auth';
import { computeShipping } from './shipping';
import { computeTaxes, sumTaxCents } from './tax';

interface SnapshotResult {
  id: number;
  grandTotalCents: number;
  integrityHash: string;
}

export async function createDraftOrder(): Promise<SnapshotResult> {
  const sessionId = readSessionId();
  const user = await getCurrentUser();
  const { items, subtotalCents } = await getCart();
  if (!items.length) {
    throw new Error('Cart empty');
  }
  // Derive province from first address later; for now shipping/tax neutral (province undefined)
  const shippingQuote = computeShipping(subtotalCents, undefined);
  const taxLines = computeTaxes(subtotalCents, undefined);
  const taxCents = sumTaxCents(taxLines);
  const grandTotalCents = subtotalCents + shippingQuote.totalCents + taxCents;
  const linePayload: { productId: number; productVariantId: number | null; quantity: number; unitPriceCents: number }[] = items.map((i: any) => ({
    productId: i.productId,
    productVariantId: i.productVariantId ?? null,
    quantity: i.quantity,
    unitPriceCents: i.productVariant ? i.productVariant.priceCents : i.product.priceCents,
  }));
  const hashSource = linePayload.map(l => `${l.productId}:${l.productVariantId || 'base'}:${l.quantity}:${l.unitPriceCents}`).join('|');
  const integrityHash = crypto.createHash('sha256').update(hashSource).digest('hex');
  const record = await prisma.draftOrder.create({
    data: {
      sessionId: sessionId || null,
      userId: user?.id || null,
      subtotalCents,
      shippingCents: shippingQuote.totalCents,
      taxCents,
      grandTotalCents,
      integrityHash,
      linesJson: JSON.stringify(linePayload)
    }
  });
  return { id: record.id, grandTotalCents, integrityHash };
}

export async function getDraftOrder(id: number) {
  return prisma.draftOrder.findUnique({ where: { id } });
}
