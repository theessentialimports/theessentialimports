"use client";
import { useState, useTransition } from 'react';

interface AccountOverviewProps {
  user: {
    id: string;
    email: string;
    username: string;
    firstName?: string | null;
    lastName?: string | null;
    birthDate?: Date | string | null;
  };
  onUpdated?: () => void;
}

export function AccountOverview({ user, onUpdated }: AccountOverviewProps) {
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [birthDate, setBirthDate] = useState(
    user.birthDate ? new Date(user.birthDate).toISOString().substring(0, 10) : ''
  );
  const [saving, startTransition] = useTransition();
  const [status, setStatus] = useState<string | null>(null);

  function reset() {
    setFirstName(user.firstName || '');
    setLastName(user.lastName || '');
    setBirthDate(user.birthDate ? new Date(user.birthDate).toISOString().substring(0, 10) : '');
  }

  function prettyBirth() {
    if (!birthDate) return '—';
    try { return new Date(birthDate).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return birthDate; }
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return; // safeguard
    const payload = { firstName: firstName.trim() || null, lastName: lastName.trim() || null, birthDate: birthDate || null };
    startTransition(async () => {
      setStatus(null);
      const res = await fetch('/api/profile', { method: 'PATCH', body: JSON.stringify(payload), headers: { 'Content-Type': 'application/json' } });
      if (res.ok) {
        setStatus('Saved');
        setEditing(false);
        onUpdated?.();
        setTimeout(() => setStatus(null), 2000);
      } else {
        const data = await res.json().catch(() => ({} as any));
        setStatus(data.error || 'Error');
      }
    });
  }

  if (!editing) {
    const displayName = (firstName || lastName) ? `${firstName || ''} ${lastName || ''}`.trim() : (user.username);
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-brand-dark/70 uppercase">Account Details</h2>
          <div className="flex items-center gap-3">
            {status && <span className="text-xs text-brand-accent">{status}</span>}
            <button type="button" onClick={() => setEditing(true)} className="text-xs font-medium text-brand-accent hover:underline">Edit</button>
          </div>
        </div>
        <dl className="grid gap-4 sm:grid-cols-2 text-sm">
          <div className="space-y-1">
            <dt className="uppercase text-[11px] tracking-wide text-brand-dark/60 font-semibold">Name</dt>
            <dd className="text-brand-dark/90 font-medium">{displayName}</dd>
          </div>
          <div className="space-y-1">
            <dt className="uppercase text-[11px] tracking-wide text-brand-dark/60 font-semibold">Email</dt>
            <dd className="text-brand-dark/90 break-all">{user.email}</dd>
          </div>
          <div className="space-y-1">
            <dt className="uppercase text-[11px] tracking-wide text-brand-dark/60 font-semibold">Birth Date</dt>
            <dd className="text-brand-dark/90">{prettyBirth()}</dd>
          </div>
          <div className="space-y-1">
            <dt className="uppercase text-[11px] tracking-wide text-brand-dark/60 font-semibold">Username</dt>
            <dd className="text-brand-dark/90">{user.username}</dd>
          </div>
        </dl>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold tracking-wide text-brand-dark/70 uppercase">Edit Account</h2>
        <div className="flex items-center gap-3">
          {status && <span className="text-xs text-brand-accent">{status}</span>}
          <button type="button" onClick={() => { reset(); setEditing(false); }} className="text-xs text-brand-dark/60 hover:text-brand-dark">Cancel</button>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-brand-dark/80">First Name</span>
          <input autoFocus value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="First name" className="w-full rounded-md border px-3 py-2 text-sm border-brand-light/60 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 outline-none bg-white" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-brand-dark/80">Last Name</span>
          <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Last name" className="w-full rounded-md border px-3 py-2 text-sm border-brand-light/60 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 outline-none bg-white" />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-brand-dark/80">Birth Date</span>
          <input type="date" value={birthDate} onChange={e => setBirthDate(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm border-brand-light/60 focus:border-brand-accent focus:ring-2 focus:ring-brand-accent/30 outline-none bg-white" />
        </label>
        <div className="space-y-1 text-sm">
          <span className="font-medium text-brand-dark/80">Email</span>
          <div className="px-3 py-2 text-sm rounded-md bg-brand-cream/60 border border-brand-light/50 text-brand-dark/80 break-all">{user.email}</div>
        </div>
      </div>
      <div className="flex items-center gap-3 pt-2">
        <button disabled={saving} type="submit" className="px-4 py-2 rounded-md bg-brand-accent text-white text-sm font-medium hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-[0.98]">
          {saving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

export default AccountOverview;
