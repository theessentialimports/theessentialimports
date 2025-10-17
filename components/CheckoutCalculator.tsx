"use client";
import { useState, useEffect } from 'react';

type QuoteResponse = {
  subtotalCents: number;
  taxes: { label: string; rate: number; amountCents: number }[];
  taxTotalCents: number;
  shipping: { baseCents: number; surchargeCents: number; totalCents: number; free: boolean };
  grandTotalCents: number;
  currency: string;
  itemCount: number;
};

const PROVINCES = [
  'AB','BC','MB','SK','ON','QC','NB','NL','NS','PE','YT','NT','NU'
];

function format(cents: number) { return `$${(cents/100).toFixed(2)}`; }

type CheckoutCalculatorProps = {
  userLoggedIn?: boolean;
  quoteOnly?: boolean; // when true, only show totals, not address capture
  presetProvince?: string; // when provided, lock province selector
};

export function CheckoutCalculator({ userLoggedIn, quoteOnly, presetProvince }: CheckoutCalculatorProps) {
  const [province, setProvince] = useState<string>(presetProvince || 'ON');
  // Address fields only used when not quoteOnly (legacy mode)
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [postal, setPostal] = useState('');
  const [saveToProfile, setSaveToProfile] = useState<boolean>(false);
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchQuote(p: string) {
    setLoading(true); setError(null);
    try {
      const payload: any = { province: p };
      if (!quoteOnly) {
        payload.firstName = firstName;
        payload.lastName = lastName;
        payload.line1 = line1;
        payload.line2 = line2;
        payload.city = city;
        payload.postalCode = postal;
        payload.save = saveToProfile && userLoggedIn;
      }
      const res = await fetch('/api/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error('Quote failed');
      const data = await res.json();
      setQuote(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchQuote(province); }, [province, quoteOnly]);

  return (
    <div className="space-y-6 border rounded-lg p-5 bg-white shadow-sm relative overflow-hidden">
      <h2 className="text-lg font-semibold flex items-center gap-2">
        <span>Tax & Delivery Estimate (Canada)</span>
        {loading && <span className="h-2 w-2 rounded-full bg-brand-accent animate-pulse-soft" aria-label="Loading" />}
      </h2>
      {!quoteOnly && (
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="col-span-2 font-medium text-[11px] uppercase tracking-wide text-brand-dark/60">Shipping Address</div>
          <div>
            <label className="block text-xs font-medium mb-1">First Name</label>
            <input value={firstName} onChange={e=>setFirstName(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Jane" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Last Name</label>
            <input value={lastName} onChange={e=>setLastName(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Doe" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium mb-1">Address Line 1</label>
            <input value={line1} onChange={e=>setLine1(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="123 Maple St" />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-medium mb-1">Address Line 2 (Optional)</label>
              <input value={line2} onChange={e=>setLine2(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Unit / Apt" />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">City</label>
            <input value={city} onChange={e=>setCity(e.target.value)} className="w-full border rounded px-2 py-1 text-sm" placeholder="Toronto" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Province / Territory</label>
            <select value={province} onChange={e => setProvince(e.target.value)} className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-brand-accent/40">
              {PROVINCES.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">Postal Code</label>
            <input value={postal} onChange={e=>setPostal(e.target.value.toUpperCase())} className="w-full border rounded px-2 py-1 text-sm" placeholder="M5V 2T6" />
          </div>
          {userLoggedIn && (
            <div className="col-span-2 flex items-center gap-2 text-xs mt-1">
              <input id="saveAddress" type="checkbox" checked={saveToProfile} onChange={e=>setSaveToProfile(e.target.checked)} className="h-3 w-3" />
              <label htmlFor="saveAddress" className="select-none">Save to my profile</label>
            </div>
          )}
        </div>
      )}
      {quoteOnly && (
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-brand-dark/70">Province:</span>
            <select disabled={!!presetProvince} value={province} onChange={e=>setProvince(e.target.value)} className="border rounded px-2 py-1 text-sm disabled:opacity-60">
              {PROVINCES.map(p => <option key={p}>{p}</option>)}
            </select>
          </div>
        </div>
      )}
      {loading && (
        <div className="space-y-2 animate-fade-in-slow" aria-hidden="true">
          <div className="h-3 rounded bg-brand-light/40 w-1/3" />
          <div className="h-3 rounded bg-brand-light/30 w-1/2" />
          <div className="h-3 rounded bg-brand-light/40 w-2/5" />
          <div className="h-3 rounded bg-brand-light/30 w-1/4" />
        </div>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {quote && !loading && (
        <div className="space-y-3 text-sm animate-fade-in">
          <div className="flex justify-between"><span className="text-brand-dark/70">Subtotal</span><span className="tabular-nums">{format(quote.subtotalCents)}</span></div>
          <div className="space-y-1">
            {quote.taxes.map(t => (
              <div key={t.label} className="flex justify-between">
                <span className="text-brand-dark/70">{t.label} {(t.rate*100).toFixed(1)}%</span><span className="tabular-nums">{format(t.amountCents)}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between"><span className="text-brand-dark/70">Shipping {quote.shipping.free && '(Free)'}</span><span className="tabular-nums">{quote.shipping.free ? '$0.00' : format(quote.shipping.totalCents)}</span></div>
          <div className="pt-3 mt-1 border-t border-dashed flex justify-between items-baseline">
            <span className="font-semibold tracking-wide">Estimated Total</span>
            <span className="font-bold text-lg tabular-nums text-brand-dark">{format(quote.grandTotalCents)}</span>
          </div>
          <p className="text-[10px] leading-snug text-brand-dark/55 pt-1">Final tax & shipping confirmed at payment. Remote surcharge applies to YT, NT, NU. Free shipping over $75 subtotal.</p>
          {quoteOnly && (
            <div className="pt-1">
              <a href="/checkout/pay" className="inline-flex items-center justify-center rounded-md bg-brand-dark text-brand-cream hover:bg-brand-accent transition px-5 py-2 text-sm font-medium shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 animate-slide-up">Proceed to Pay →</a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CheckoutCalculator;
