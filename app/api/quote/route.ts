import { NextRequest, NextResponse } from 'next/server';
import { getCart } from '../../../lib/cart';
import { computeTaxes, sumTaxCents } from '../../../lib/tax';
import { computeShipping } from '../../../lib/shipping';

type QuoteRequest = {
  province?: string; // Canadian province / territory code (e.g. ON, BC)
};

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as QuoteRequest;
    const province = body.province?.toUpperCase();
    const { items, subtotalCents } = await getCart();
    const taxes = computeTaxes(subtotalCents, province);
    const taxTotalCents = sumTaxCents(taxes);
    const shipping = computeShipping(subtotalCents, province);
    const grandTotalCents = subtotalCents + taxTotalCents + shipping.totalCents;
    return NextResponse.json({
      subtotalCents,
      taxes,
      taxTotalCents,
      shipping,
      grandTotalCents,
      currency: 'CAD',
      itemCount: items.length
    });
  } catch (e: any) {
    return NextResponse.json({ error: 'Invalid request', detail: e?.message }, { status: 400 });
  }
}
