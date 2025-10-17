"use client";
import { useState, useTransition, useEffect } from 'react';

export interface BillingAddressData {
  firstName: string; lastName: string; line1: string; line2: string; city: string; province: string; postalCode: string;
}

interface BillingAddressFormProps {
  shippingAddress?: Partial<BillingAddressData> | null;
  onSubmit?: (data: BillingAddressData) => Promise<void> | void;
}

const EMPTY: BillingAddressData = { firstName: '', lastName: '', line1: '', line2: '', city: '', province: '', postalCode: '' };

export function BillingAddressForm({ shippingAddress, onSubmit }: BillingAddressFormProps) {
  const [sameAsShipping, setSameAsShipping] = useState(!!shippingAddress);
  const [saving, start] = useTransition();
  const [form, setForm] = useState<BillingAddressData>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const disabled = sameAsShipping;

  useEffect(() => {
    if (sameAsShipping && shippingAddress) {
      setForm(prev => ({ ...prev, ...shippingAddress } as BillingAddressData));
    } else if (sameAsShipping && !shippingAddress) {
      setSameAsShipping(false); // nothing to copy
    }
  }, [sameAsShipping, shippingAddress]);

  function update<K extends keyof BillingAddressData>(key: K, value: string) {
    setForm(f => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    start(async () => {
      try {
        await fetch('/api/checkout/billing', { method: 'POST', body: JSON.stringify(form), headers: { 'Content-Type': 'application/json' } });
        await onSubmit?.(form);
      } catch (e: any) {
        setError('Failed to save billing address');
      }
    });
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="flex items-center gap-2">
        <input id="sameAsShipping" type="checkbox" className="h-4 w-4 rounded border-brand-light/60" checked={sameAsShipping} onChange={e => setSameAsShipping(e.target.checked)} />
        <label htmlFor="sameAsShipping" className="text-xs font-medium text-brand-dark/80">Billing address is same as shipping</label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 bg-white/70 border border-brand-light/60 rounded-lg p-4 text-sm">
        <Field label="First Name" value={form.firstName} onChange={v => update('firstName', v)} required disabled={disabled} />
        <Field label="Last Name" value={form.lastName} onChange={v => update('lastName', v)} required disabled={disabled} />
        <Field label="Address Line 1" value={form.line1} onChange={v => update('line1', v)} required disabled={disabled} className="sm:col-span-2" />
        <Field label="Address Line 2" value={form.line2} onChange={v => update('line2', v)} disabled={disabled} className="sm:col-span-2" />
        <Field label="City" value={form.city} onChange={v => update('city', v)} required disabled={disabled} />
        <Field label="Province/State" value={form.province} onChange={v => update('province', v)} required disabled={disabled} />
        <Field label="Postal Code" value={form.postalCode} onChange={v => update('postalCode', v)} required disabled={disabled} />
      </div>
      <div className="flex items-center gap-3 pt-1">
        <button disabled={saving || disabled} type="submit" className="px-4 py-2 rounded-md bg-brand-accent text-white text-xs font-semibold tracking-wide hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-[0.98]">
          {saving ? 'Saving…' : 'Save Billing Address'}
        </button>
        {error && <span className="text-xs text-red-600">{error}</span>}
      </div>
    </form>
  );
}

interface FieldProps { label: string; value: string; onChange(v:string): void; required?: boolean; disabled?: boolean; className?: string; }
function Field({ label, value, onChange, required, disabled, className }: FieldProps) {
  return (
    <label className={"space-y-1 flex flex-col " + (className || '')}>
      <span className="text-brand-dark/70 text-[11px] font-semibold tracking-wide uppercase">{label}{required && <span className="text-brand-accent">*</span>}</span>
      <input value={value} onChange={e => onChange(e.target.value)} required={required} disabled={disabled} className="rounded-md border px-3 py-2 text-sm border-brand-light/60 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 outline-none bg-white disabled:opacity-60" />
    </label>
  );
}

export default BillingAddressForm;