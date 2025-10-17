'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';

export default function ConfirmForm({ token }: { token: string }) {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) { setError('Passwords do not match'); return; }
    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/password/reset/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, newPassword: password })
        });
        if (res.ok) {
          setDone(true);
        } else {
          const data = await res.json().catch(()=>({}));
          setError(data.error || 'Reset failed');
        }
      } catch {
        setError('Network error');
      }
    });
  }

  if (done) return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-4">
      <h1 className="text-2xl font-display tracking-tight">Password updated</h1>
      <p className="text-sm text-brand-dark/70">You can now log in with your new password.</p>
      <Link href="/login" className="text-brand-accent hover:underline text-sm">Go to login</Link>
    </div>
  );

  return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-6">
      <h1 className="text-2xl font-display tracking-tight">Set a new password</h1>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-[11px] font-semibold tracking-wide uppercase text-brand-dark/70">New Password</label>
          <input type="password" required value={password} onChange={e=>setPassword(e.target.value)} className="w-full rounded border px-3 py-2 text-sm" />
        </div>
        <div className="space-y-1">
          <label className="text-[11px] font-semibold tracking-wide uppercase text-brand-dark/70">Confirm Password</label>
          <input type="password" required value={confirm} onChange={e=>setConfirm(e.target.value)} className="w-full rounded border px-3 py-2 text-sm" />
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
        <button disabled={pending} className="px-4 py-2 rounded bg-brand-accent text-white text-xs font-semibold disabled:opacity-50">{pending?'Updating…':'Update Password'}</button>
      </form>
      <p className="text-xs text-brand-dark/60">Token links expire after 30 minutes. <Link href="/password/reset/request" className="text-brand-accent hover:underline">Request new link</Link></p>
    </div>
  );
}
