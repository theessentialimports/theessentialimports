"use client";
import React from 'react';

interface Variant {
  id: number;
  label: string;
  priceCents: number;
  perUnitInfo?: string | null;
  inStock: number;
  processingTimeDays: number;
  sortOrder: number;
}

interface Props {
  variants: Variant[];
  productId: number;
  actionAdd: (formData: FormData) => Promise<void>;
}

export function VariantSelector({ variants, productId, actionAdd }: Props) {
  const [selected, setSelected] = React.useState<Variant | null>(variants[0] || null);
  const [qty, setQty] = React.useState(1);
  const [adding, setAdding] = React.useState(false);
  const [justAdded, setJustAdded] = React.useState(false);

  async function clientAction(formData: FormData) {
    if (!selected) return;
    try {
      setAdding(true);
      await actionAdd(formData);
  setJustAdded(true);
  setTimeout(() => setJustAdded(false), 450);
    } finally {
      setAdding(false);
    }
  }
  return (
  <div className="space-y-4 animate-fade-in">
      <div className="space-y-3">
        <p className="text-xs font-medium tracking-wide text-brand-dark/70">Size <span className="font-normal text-brand-dark/60">(required)</span></p>
        <ul className="border rounded-md bg-white overflow-hidden divide-y" role="radiogroup" aria-label="Select size">
          {variants.map((v, idx) => {
            const disabled = v.inStock <= 0 && v.priceCents === 0;
            const active = selected?.id === v.id;
            return (
              <li key={v.id} className="relative animate-slide-up" style={{ animationDelay: `${idx * 35}ms` }}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-disabled={disabled}
                  disabled={disabled}
                  data-variant-id={v.id}
                  onClick={() => { if (!disabled) { setSelected(v); } }}
                  className={`group w-full text-left flex items-center justify-between gap-4 pl-3 pr-4 py-3 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 ${active ? 'bg-brand-dark/90 text-brand-cream' : 'hover:bg-brand-light/30'} ${disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
                >
                  {/* Left selection indicator */}
                  <span className={`flex-shrink-0 h-4 w-4 rounded-full border flex items-center justify-center text-[10px] mr-1 ${active ? 'border-brand-cream bg-brand-cream text-brand-dark' : 'border-brand-dark/40 group-hover:border-brand-dark/70'} ${disabled ? 'border-brand-dark/20' : ''}`}>{active ? '✓' : ''}</span>
                  <div className="flex flex-col flex-1 min-w-0">
                    <span className="font-medium tracking-tight truncate">{v.label}{v.perUnitInfo && v.perUnitInfo.startsWith('$') && v.perUnitInfo.includes('/') ? ` (${v.perUnitInfo.replace(/\s*\/100ml|\s*\/kg/i,'')})` : ''}</span>
                    {v.perUnitInfo && !v.perUnitInfo.toLowerCase().includes('contact') && (
                      <span className={`text-[11px] ${active ? 'text-brand-cream/80' : 'text-brand-dark/50'}`}>{v.perUnitInfo}</span>
                    )}
                    {v.priceCents === 0 && <span className="text-[11px] text-brand-accent/90">Contact Us</span>}
                    <span className={`text-[10px] mt-0.5 ${active ? 'text-brand-cream/70' : 'text-brand-dark/40'}`}>{v.inStock > 0 ? `${v.inStock} in stock` : 'Out of stock'} • {v.processingTimeDays}d</span>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="font-semibold text-sm tabular-nums">{v.priceCents === 0 ? '—' : `$${(v.priceCents/100).toFixed(2)}`}</span>
                  </div>
                  {/* Active border accent */}
                  {active && <span className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-brand-accent to-brand-dark/80" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {selected && (
        <div className="space-y-2 text-sm border rounded-md bg-white p-4">
          <div className="flex flex-wrap items-center gap-4">
            <span className="text-brand-accent font-semibold text-lg">{selected.priceCents === 0 ? 'Contact for pricing' : `$${(selected.priceCents/100).toFixed(2)}`}</span>
            {selected.perUnitInfo && <span className="text-xs text-brand-dark/60">{selected.perUnitInfo}</span>}
          </div>
          <div className="text-xs text-brand-dark/60">
            {selected.inStock > 0 ? `${selected.inStock} in stock` : 'Out of stock'} • {selected.processingTimeDays} day processing
          </div>
        </div>
      )}
  <form action={clientAction} className="space-y-3">
        <input type="hidden" name="productId" value={productId} />
  <input type="hidden" name="variantId" value={selected?.id ?? ''} data-selected-variant={selected?.id ?? ''} />
        <input type="hidden" name="quantity" value={qty} />
        <div className="flex items-center gap-2">
          <label className="text-xs font-medium text-brand-dark/70">Qty</label>
          <input type="number" min={1} value={qty} onChange={e => setQty(parseInt(e.target.value)||1)} className="w-16 border rounded px-2 py-1 text-sm" />
        </div>
        <button
          disabled={!selected || selected.priceCents===0 || adding}
          type="submit"
          className={`relative overflow-hidden bg-brand-dark disabled:bg-brand-dark/30 disabled:cursor-not-allowed text-brand-cream px-5 py-2 rounded-md text-sm font-medium transition flex items-center gap-2 ${justAdded ? 'animate-scale-in ring-2 ring-brand-accent/60' : 'hover:bg-brand-accent'}`}
        >
          {adding && <span className="h-3 w-3 rounded-full bg-brand-cream animate-ping" aria-hidden="true" />}
          {justAdded ? 'Added!' : (selected?.priceCents===0 ? 'Contact Us' : 'Add to Cart')}
          {justAdded && <span className="absolute inset-0 pointer-events-none opacity-30 bg-gradient-to-r from-brand-accent/0 via-brand-accent/40 to-brand-accent/0 animate-[shine_.35s_ease-in-out]" />}
        </button>
      </form>
    </div>
  );
}
