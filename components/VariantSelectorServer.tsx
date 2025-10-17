import { addToCart } from '../lib/cart';
import { VariantSelector } from './VariantSelector';

interface Variant { id:number; label:string; priceCents:number; perUnitInfo?:string|null; inStock:number; processingTimeDays:number; sortOrder:number }

export function VariantSelectorServer({ variants, productId }: { variants: Variant[]; productId: number }) {
  async function actionAdd(formData: FormData) {
    'use server';
    const pid = Number(formData.get('productId'));
    const variantIdRaw = formData.get('variantId');
    const quantity = Number(formData.get('quantity')) || 1;
    const variantId = variantIdRaw ? Number(variantIdRaw) : undefined;
    await addToCart(pid, quantity, variantId);
  }
  return <VariantSelector variants={variants} productId={productId} actionAdd={actionAdd} />;
}
