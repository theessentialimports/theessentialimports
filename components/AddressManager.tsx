"use client";
import { useState, useTransition, useEffect } from 'react';

interface AddressManagerProps {
  addresses: any[];
  onAdded?: () => void;
}

export function AddressManager({ addresses, onAdded }: AddressManagerProps) {
  const [open, setOpen] = useState(addresses.length === 0);
  const [saving, startTransition] = useTransition();
  const [form, setForm] = useState({
    firstName: '', lastName: '', line1: '', line2: '', city: '', province: '', postalCode: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [csrf, setCsrf] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState<any>({});

  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/csrf', { method: 'GET', cache: 'no-store' });
        if (r.ok) {
          const data = await r.json();
          if (data?.token) setCsrf(data.token);
        }
      } catch {
        // leave csrf null; server will reject if strict, but UI can show generic error on submit
      }
    })();
  }, []);

  function update<K extends keyof typeof form>(key: K, value: string) {
    setForm(f => ({ ...f, [key]: value }));
  }

  function updateEdit(key: string, value: string) {
    setEditForm((f: any) => ({ ...f, [key]: value }));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
  const headers: Record<string,string> = { 'Content-Type': 'application/json' };
  if (csrf) headers['x-csrf-token'] = csrf;
  const res = await fetch('/api/addresses', { method: 'POST', body: JSON.stringify(form), headers });
      if (res.ok) {
        setForm({ firstName: '', lastName: '', line1: '', line2: '', city: '', province: '', postalCode: '' });
        setOpen(false);
        onAdded?.();
      } else {
        const data = await res.json().catch(() => ({} as any));
        setError(data.error || 'Failed');
      }
    });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-brand-dark/70 uppercase">Addresses</h2>
        <button type="button" onClick={() => setOpen(o => !o)} className="text-xs font-medium text-brand-accent hover:underline">
          {open ? 'Close' : 'Add New'}
        </button>
      </div>
      {!addresses.length && !open && (
        <p className="text-sm text-brand-dark/60">No addresses yet.</p>
      )}
      {!!addresses.length && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {addresses.map(a => {
            const isEditing = editingId === a.id;
            return (
              <li key={a.id} className="rounded-lg border border-brand-light/50 bg-white/80 p-3 text-xs leading-relaxed space-y-2">
                {!isEditing && (
                  <>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="font-medium text-brand-dark text-sm mb-1">{a.firstName} {a.lastName}</div>
                        <div>{a.line1}{a.line2 ? `, ${a.line2}` : ''}</div>
                        <div>{a.city}, {a.state} {a.postalCode}</div>
                        <div className="uppercase tracking-wide text-brand-dark/60 mt-1">{a.country || 'CA'}</div>
                      </div>
                      <button type="button" onClick={() => { setEditingId(a.id); setEditForm({ ...a, province: a.state }); }} className="text-[11px] font-medium text-brand-accent hover:underline">Edit</button>
                    </div>
                  </>
                )}
                {isEditing && (
                  <form onSubmit={(e) => { e.preventDefault(); startTransition(async () => {
                    const headers: Record<string,string> = { 'Content-Type': 'application/json' };
                    if (csrf) headers['x-csrf-token'] = csrf;
                    const res = await fetch('/api/addresses/'+a.id, { method: 'PUT', headers, body: JSON.stringify({
                      firstName: editForm.firstName,
                      lastName: editForm.lastName,
                      line1: editForm.line1,
                      line2: editForm.line2,
                      city: editForm.city,
                      province: editForm.province || editForm.state,
                      postalCode: editForm.postalCode
                    }) });
                    if (res.ok) { setEditingId(null); onAdded?.(); } else {
                      // silently fail for now, could show message
                    }
                  }); }} className="grid gap-2">
                    <div className="grid grid-cols-2 gap-2">
                      <input value={editForm.firstName||''} onChange={e=>updateEdit('firstName', e.target.value)} placeholder="First" className="border rounded px-2 py-1" />
                      <input value={editForm.lastName||''} onChange={e=>updateEdit('lastName', e.target.value)} placeholder="Last" className="border rounded px-2 py-1" />
                      <input value={editForm.line1||''} onChange={e=>updateEdit('line1', e.target.value)} placeholder="Line 1" className="col-span-2 border rounded px-2 py-1" />
                      <input value={editForm.line2||''} onChange={e=>updateEdit('line2', e.target.value)} placeholder="Line 2" className="col-span-2 border rounded px-2 py-1" />
                      <input value={editForm.city||''} onChange={e=>updateEdit('city', e.target.value)} placeholder="City" className="border rounded px-2 py-1" />
                      <input value={editForm.province||editForm.state||''} onChange={e=>updateEdit('province', e.target.value.toUpperCase())} placeholder="Prov" className="border rounded px-2 py-1" />
                      <input value={editForm.postalCode||''} onChange={e=>updateEdit('postalCode', e.target.value.toUpperCase())} placeholder="Postal" className="border rounded px-2 py-1" />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button disabled={saving} className="px-3 py-1.5 rounded bg-brand-accent text-white text-[11px] font-semibold disabled:opacity-40">{saving?'Saving…':'Save'}</button>
                      <button type="button" onClick={()=>{ setEditingId(null); }} className="text-[11px] text-brand-dark/60 hover:text-brand-accent">Cancel</button>
                    </div>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {open && (
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 bg-white/70 border border-brand-light/50 rounded-lg p-4 text-sm">
          <Field label="First Name" value={form.firstName} onChange={v => update('firstName', v)} required />
          <Field label="Last Name" value={form.lastName} onChange={v => update('lastName', v)} required />
          <Field label="Address Line 1" value={form.line1} onChange={v => update('line1', v)} required className="sm:col-span-2" />
            <Field label="Address Line 2" value={form.line2} onChange={v => update('line2', v)} className="sm:col-span-2" />
          <Field label="City" value={form.city} onChange={v => update('city', v)} required />
          <Field label="Province/State" value={form.province} onChange={v => update('province', v)} required />
          <Field label="Postal Code" value={form.postalCode} onChange={v => update('postalCode', v)} required />
          <div className="sm:col-span-2 flex items-center gap-3 pt-2">
            <button disabled={saving} type="submit" className="px-4 py-2 rounded-md bg-brand-accent text-white text-xs font-semibold tracking-wide hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-[0.98]">
              {saving ? 'Saving…' : 'Save Address'}
            </button>
            {error && <span className="text-xs text-red-600">{error}</span>}
          </div>
        </form>
      )}
    </div>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange(v: string): void;
  required?: boolean;
  className?: string;
}
function Field({ label, value, onChange, required, className }: FieldProps) {
  return (
    <label className={"space-y-1 flex flex-col " + (className || '')}>
      <span className="text-brand-dark/70 text-[11px] font-semibold tracking-wide uppercase">{label}{required && <span className="text-brand-accent">*</span>}</span>
      <input
        value={value}
        onChange={e => onChange(e.target.value)}
        required={required}
        className="rounded-md border px-3 py-2 text-sm border-brand-light/60 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 outline-none bg-white"
      />
    </label>
  );
}

export default AddressManager;
