// Shipping calculation for Canada-only launch
// Basic rules:
// - Base flat rate: $7.95
// - Free shipping threshold: $75 subtotal (before tax)
// - Remote territory surcharge (YT, NT, NU): +$6 (unless free shipping kicks in)

export type ShippingQuote = { baseCents: number; surchargeCents: number; totalCents: number; free: boolean };

const BASE_RATE_CENTS = 795;
const FREE_THRESHOLD_CENTS = 7500;
const REMOTE_SURCHARGE_CENTS = 600;
const REMOTE_SET = new Set(['YT', 'NT', 'NU']);

export function computeShipping(subtotalCents: number, provinceCode: string | undefined): ShippingQuote {
  const province = provinceCode?.toUpperCase();
  if (subtotalCents >= FREE_THRESHOLD_CENTS) {
    return { baseCents: 0, surchargeCents: 0, totalCents: 0, free: true };
  }
  const remote = province ? REMOTE_SET.has(province) : false;
  const surcharge = remote ? REMOTE_SURCHARGE_CENTS : 0;
  return {
    baseCents: BASE_RATE_CENTS,
    surchargeCents: surcharge,
    totalCents: BASE_RATE_CENTS + surcharge,
    free: false
  };
}
