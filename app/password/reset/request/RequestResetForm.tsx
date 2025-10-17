'use client';

import { useState, useTransition } from 'react';

export default function RequestResetForm() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string|null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      try {
        const res = await fetch('/api/auth/password/reset/request', {
          method: 'POST',
            headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        if (res.ok) {
          setSent(true);
        } else {
          setError('Something went wrong');
        }
      } catch (err) {
        setError('Network error');
      }
    });
  }

  if (sent) return <div className="text-sm text-green-700 bg-green-50 border border-green-200 p-4 rounded">If the email exists, a reset link has been sent.</div>;

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-[11px] font-semibold tracking-wide uppercase text-brand-dark/70">Email</label>
        <input
          type="email"
          required
          value={email}
          onChange={e=>setEmail(e.target.value)}
          className="w-full rounded border px-3 py-2 text-sm"
          placeholder="you@example.com"
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button
        disabled={pending}
        className="px-4 py-2 rounded bg-brand-accent text-white text-xs font-semibold disabled:opacity-50"
      >{pending?'Sending…':'Send Reset Link'}</button>
    </form>
  );
}
