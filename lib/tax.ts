// Canadian tax utilities
// Province codes and rates. HST provinces have a single combined rate.
// For provinces with multiple components we return separate lines.
export type TaxLine = { label: string; rate: number; amountCents: number };

type ProvinceTaxConfig =
  | { mode: 'HST'; rate: number }
  | { mode: 'GST_PST'; gst: number; pst: number; pstLabel?: string }
  | { mode: 'GST_ONLY'; gst: number };

export const PROVINCE_TAX: Record<string, ProvinceTaxConfig> = {
  AB: { mode: 'GST_ONLY', gst: 0.05 },
  BC: { mode: 'GST_PST', gst: 0.05, pst: 0.07 },
  MB: { mode: 'GST_PST', gst: 0.05, pst: 0.07 },
  SK: { mode: 'GST_PST', gst: 0.05, pst: 0.06 },
  QC: { mode: 'GST_PST', gst: 0.05, pst: 0.09975, pstLabel: 'QST' },
  ON: { mode: 'HST', rate: 0.13 },
  NB: { mode: 'HST', rate: 0.15 },
  NL: { mode: 'HST', rate: 0.15 },
  NS: { mode: 'HST', rate: 0.15 },
  PE: { mode: 'HST', rate: 0.15 },
  YT: { mode: 'GST_ONLY', gst: 0.05 },
  NT: { mode: 'GST_ONLY', gst: 0.05 },
  NU: { mode: 'GST_ONLY', gst: 0.05 }
};

function roundCents(value: number): number {
  return Math.round(value);
}

export function computeTaxes(subtotalCents: number, provinceCode: string | undefined): TaxLine[] {
  if (!provinceCode) return [];
  const cfg = PROVINCE_TAX[provinceCode.toUpperCase()];
  if (!cfg) return [];
  const lines: TaxLine[] = [];
  if (cfg.mode === 'HST') {
    const amount = roundCents(subtotalCents * cfg.rate);
    lines.push({ label: 'HST', rate: cfg.rate, amountCents: amount });
  } else if (cfg.mode === 'GST_ONLY') {
    const amount = roundCents(subtotalCents * cfg.gst);
    lines.push({ label: 'GST', rate: cfg.gst, amountCents: amount });
  } else if (cfg.mode === 'GST_PST') {
    const gstAmount = roundCents(subtotalCents * cfg.gst);
    const pstAmount = roundCents(subtotalCents * cfg.pst);
    lines.push({ label: 'GST', rate: cfg.gst, amountCents: gstAmount });
    lines.push({ label: cfg.pstLabel || 'PST', rate: cfg.pst, amountCents: pstAmount });
  }
  return lines;
}

export function sumTaxCents(lines: TaxLine[]): number {
  return lines.reduce((s, l) => s + l.amountCents, 0);
}
