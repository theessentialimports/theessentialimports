"use client";
import { useEffect, useState } from 'react';

type Address = {
  id: number;
  firstName: string; lastName: string;
  line1: string; line2?: string | null;
  city: string; state: string; postalCode: string;
};

type Props = {
  userLoggedIn: boolean;
  onAddressResolved: (addr: Partial<Address> & { province?: string }) => void;
  existingAddresses?: Address[];
};

const PROVINCES = ['AB','BC','MB','SK','ON','QC','NB','NL','NS','PE','YT','NT','NU'];

export function AddressSelector({ userLoggedIn, onAddressResolved, existingAddresses = [] }: Props) {
  const [mode, setMode] = useState<'pick' | 'new'>(existingAddresses.length ? 'pick' : 'new');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [csrf, setCsrf] = useState<string | null>(null);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('ON');
  const [postal, setPostal] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function isValidNew() {
    return firstName && lastName && line1 && city && postal && province;
  }

  async function saveNewIfNeeded() {
    if (!userLoggedIn) return;
    setSaving(true); setError(null);
    try {
      const headers: Record<string,string> = { 'Content-Type': 'application/json' };
      if (csrf) headers['x-csrf-token'] = csrf;
      const res = await fetch('/api/addresses', { method: 'POST', headers, body: JSON.stringify({ firstName, lastName, line1, line2, city, province, postalCode: postal }) });
      if (!res.ok) throw new Error('Save failed');
      const data: Address = await res.json();
      setSelectedId(data.id);
      // pass upward immediately
      onAddressResolved({ ...data, province: data.state });
    } catch(e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  function submitSelection() {
    if (mode === 'pick') {
      const addr = existingAddresses.find(a => a.id === selectedId);
      if (addr) onAddressResolved({ ...addr, province: addr.state });
    } else {
      onAddressResolved({ firstName, lastName, line1, line2, city, province, postalCode: postal });
    }
  }

  // Fetch csrf token once (reuse same /api/csrf used elsewhere)
  useEffect(() => {
    (async () => {
      try {
        const r = await fetch('/api/csrf', { cache: 'no-store' });
        if (r.ok) {
          const d = await r.json();
            if (d?.token) setCsrf(d.token);
        }
      } catch {/* ignore */}
    })();
  }, []);

  // Preselect first existing address (improves UX) but do NOT resolve upward until user confirms.
  useEffect(() => {
    if (mode === 'pick' && existingAddresses.length && selectedId == null) {
      setSelectedId(existingAddresses[0].id);
    }
  }, [mode, existingAddresses, selectedId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-display tracking-tight text-brand-dark">Shipping Address</h2>
        {existingAddresses.length > 0 && (
          <div className="inline-flex rounded-md overflow-hidden border">
            <button type="button" onClick={()=>setMode('pick')} className={`px-3 py-1.5 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 ${mode==='pick'?'bg-brand-dark text-brand-cream':'bg-white hover:bg-brand-light/20'}`}>Saved</button>
            <button type="button" onClick={()=>setMode('new')} className={`px-3 py-1.5 text-xs font-medium border-l transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 ${mode==='new'?'bg-brand-dark text-brand-cream':'bg-white hover:bg-brand-light/20'}`}>New</button>
          </div>
        )}
      </div>

      {mode==='pick' && (
        <div className="space-y-5">
          {!existingAddresses.length && <p className="text-sm text-brand-dark/70">No saved addresses.</p>}
          <ul className="grid sm:grid-cols-2 gap-3">
            {existingAddresses.map(a => (
              <li key={a.id} className={`group relative border rounded-lg p-4 cursor-pointer transition bg-white/80 backdrop-blur-sm shadow-sm hover:shadow-md ${selectedId===a.id?'ring-2 ring-brand-accent border-brand-accent shadow-md':'hover:border-brand-accent/60'}`} onClick={()=> { setSelectedId(a.id); const addr = existingAddresses.find(x=>x.id===a.id); if (addr) onAddressResolved({ ...addr, province: addr.state }); }}>
                <div className="font-semibold text-sm flex items-center gap-2">
                  <span className={`inline-block h-3 w-3 rounded-full border transition ${selectedId===a.id ? 'bg-brand-accent border-brand-accent shadow-[0_0_0_2px_rgba(0,0,0,0.05)]' : 'border-brand-dark/30 group-hover:border-brand-accent/70'}`}></span>
                  {a.firstName} {a.lastName}
                </div>
                <div className="mt-1 text-[11px] text-brand-dark/70 leading-snug">{a.line1}{a.line2?`, ${a.line2}`:''}</div>
                <div className="text-[11px] text-brand-dark/60">{a.city}, {a.state} {a.postalCode}</div>
              </li>
            ))}
          </ul>
          <button type="button" disabled={!selectedId} onClick={submitSelection} className="px-5 py-2 rounded-md bg-brand-dark text-brand-cream text-sm font-medium shadow-sm hover:bg-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 disabled:opacity-40 disabled:cursor-not-allowed transition">Confirm & Continue</button>
        </div>
      )}

      {mode==='new' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-medium mb-1">First Name</label>
              <input value={firstName} onChange={e=>setFirstName(e.target.value)} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Last Name</label>
              <input value={lastName} onChange={e=>setLastName(e.target.value)} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium mb-1">Address Line 1</label>
              <input value={line1} onChange={e=>setLine1(e.target.value)} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40" />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-medium mb-1">Address Line 2</label>
              <input value={line2} onChange={e=>setLine2(e.target.value)} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40" placeholder="Optional" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">City</label>
              <input value={city} onChange={e=>setCity(e.target.value)} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Province</label>
              <select value={province} onChange={e=>setProvince(e.target.value)} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40">
                {PROVINCES.map(p=> <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Postal Code</label>
              <input value={postal} onChange={e=>setPostal(e.target.value.toUpperCase())} className="w-full border rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-brand-accent/40" placeholder="A1A 1A1" />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {userLoggedIn && <button onClick={saveNewIfNeeded} disabled={!isValidNew()||saving} className="px-5 py-2 rounded-md bg-brand-dark text-brand-cream text-sm font-medium shadow-sm hover:bg-brand-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 disabled:opacity-40 disabled:cursor-not-allowed transition">{saving?'Saving...':'Save to Profile'}</button>}
            <button onClick={submitSelection} disabled={!isValidNew()} className="px-5 py-2 rounded-md bg-brand-accent text-white text-sm font-medium shadow-sm hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 disabled:opacity-40 disabled:cursor-not-allowed transition">Use This Address</button>
          </div>
          {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
      )}
    </div>
  );
}

export default AddressSelector;
