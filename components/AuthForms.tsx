"use client";
import { useState } from 'react';

interface Props {
  mode?: 'login' | 'register';
}

export function AuthForms({ mode = 'login' }: Props) {
  const [active, setActive] = useState<'login' | 'register'>(mode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setLoading(true);
    const form = new FormData(e.target as HTMLFormElement);
    const payload = {
      usernameOrEmail: form.get('usernameOrEmail'),
      password: form.get('password')
    };
    try {
  const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Login failed');
      window.location.href = '/profile';
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null); setLoading(true);
    const form = new FormData(e.target as HTMLFormElement);
    const password = form.get('password') as string;
    const confirmPassword = form.get('confirmPassword') as string;
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    const birthMonth = form.get('birthMonth');
    const birthDay = form.get('birthDay');
    const birthYear = form.get('birthYear');
    const payload: any = {
      username: form.get('username'),
      email: form.get('email'),
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      password,
      confirmPassword
    };
    if (birthMonth || birthDay || birthYear) {
      payload.birthMonth = birthMonth ? Number(birthMonth) : undefined;
      payload.birthDay = birthDay ? Number(birthDay) : undefined;
      payload.birthYear = birthYear ? Number(birthYear) : undefined;
    }
    try {
  const res = await fetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Registration failed');
      window.location.href = '/profile';
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="flex gap-3 mb-6 justify-center">
        <button
          type="button"
          onClick={() => setActive('login')}
          className={`px-4 py-2 rounded font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-accent/50 ${
            active==='login'
              ? 'bg-brand-accent text-white shadow'
              : 'border border-brand-accent text-brand-accent bg-transparent hover:bg-brand-accent/10'
          }`}
        >Login</button>
        <button
          type="button"
          onClick={() => setActive('register')}
          className={`px-4 py-2 rounded font-medium transition focus:outline-none focus:ring-2 focus:ring-brand-accent/50 ${
            active==='register'
              ? 'bg-brand-accent text-white shadow'
              : 'border border-brand-accent text-brand-accent bg-transparent hover:bg-brand-accent/10'
          }`}
        >Create Account</button>
      </div>
      {error && <div className="mb-4 text-sm text-red-600">{error}</div>}
      {active === 'login' ? (
        <form onSubmit={handleLogin} className="space-y-4 bg-white/70 backdrop-blur p-6 rounded shadow">
          <div>
            <label className="block mb-1 text-sm font-medium">Username or Email</label>
            <input name="usernameOrEmail" required className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium">Password</label>
            <input name="password" type="password" required className="w-full border rounded px-3 py-2" />
          </div>
          <button disabled={loading} className="w-full bg-brand-dark text-brand-cream hover:bg-brand-accent transition font-semibold py-2 rounded disabled:opacity-50">{loading? 'Logging in...' : 'Login'}</button>
        </form>
      ) : (
        <form onSubmit={handleRegister} className="space-y-4 bg-white/70 backdrop-blur p-6 rounded shadow">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium">First Name</label>
              <input name="firstName" required className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">Last Name</label>
              <input name="lastName" required className="w-full border rounded px-3 py-2" />
            </div>
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium">Username</label>
            <input name="username" required minLength={3} className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium">Email</label>
            <input name="email" type="email" required className="w-full border rounded px-3 py-2" />
          </div>
          <div>
            <label className="block mb-1 text-sm font-medium">Birthday (optional)</label>
            <div className="flex gap-2">
              <select name="birthMonth" className="border rounded px-2 py-2 flex-1">
                <option value="">Month</option>
                {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i)=>(<option key={m} value={i+1}>{m}</option>))}
              </select>
              <select name="birthDay" className="border rounded px-2 py-2 w-20">
                <option value="">Day</option>
                {Array.from({length:31},(_,i)=>i+1).map(d=>(<option key={d} value={d}>{d}</option>))}
              </select>
              <select name="birthYear" className="border rounded px-2 py-2 w-28">
                <option value="">Year</option>
                {Array.from({length: 100},(_,i)=> new Date().getFullYear()-i).map(y=>(<option key={y} value={y}>{y}</option>))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium">Password</label>
              <input name="password" type="password" required minLength={6} className="w-full border rounded px-3 py-2" />
            </div>
            <div>
              <label className="block mb-1 text-sm font-medium">Confirm Password</label>
              <input name="confirmPassword" type="password" required minLength={6} className="w-full border rounded px-3 py-2" />
            </div>
          </div>
          <button disabled={loading} className="w-full bg-brand-accent text-white hover:brightness-110 transition font-semibold py-2 rounded disabled:opacity-50 shadow">{loading? 'Creating Account...' : 'Create Account'}</button>
          <div className="text-center text-sm">
            Already have an account?{' '}
            <button type="button" onClick={()=>setActive('login')} className="text-brand-accent hover:underline">Sign in</button>
          </div>
        </form>
      )}
    </div>
  );
}
