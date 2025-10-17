"use client";
import React from 'react';

const methods = [
  { key: 'card', label: 'Card', icon: '💳' },
  { key: 'apple', label: 'Apple Pay', icon: '🍎' },
  { key: 'paypal', label: 'PayPal', icon: '🅿️' },
  { key: 'bank', label: 'Bank', icon: '🏦' },
];

export default function PaymentMethods() {
  const [method, setMethod] = React.useState('card');
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Payment Method</h2>
      <div className="flex flex-wrap gap-2">
        {methods.map(m => (
          <button
            key={m.key}
            type="button"
            onClick={() => setMethod(m.key)}
            className={`px-3 py-1.5 text-xs rounded-md border shadow-sm flex items-center gap-1 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50 ${method===m.key? 'bg-brand-dark text-brand-cream border-brand-dark':'bg-white hover:bg-brand-light/30'}`}
          >
            <span>{m.icon}</span>{m.label}
          </button>
        ))}
      </div>
      <div className="p-4 border rounded-lg bg-white shadow-sm text-sm space-y-4">
        {method==='card' && (
          <div className="space-y-3">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">Card Number</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="4242 4242 4242 4242" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Expiry (MM/YY)</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="12/28" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">CVC</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="123" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">Name on Card</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="Jane Doe" />
              </div>
            </div>
            <p className="text-[10px] text-brand-dark/50">Card details are not actually processed (placeholder).</p>
          </div>
        )}
        {method==='apple' && (
          <div className="space-y-2 text-sm text-brand-dark/70">
            <p>Apple Pay placeholder. A real button would appear here on supported devices.</p>
            <button className="px-4 py-2 rounded-md bg-black text-white text-sm font-medium shadow-inner"> Pay</button>
            <p className="text-[10px] text-brand-dark/50">Device + browser must support Apple Pay.</p>
          </div>
        )}
        {method==='paypal' && (
          <div className="space-y-3 text-sm">
            <p className="text-brand-dark/70">You will be redirected to PayPal to complete your purchase.</p>
            <button className="px-4 py-2 rounded-md bg-[#ffc439] text-[#111] font-semibold text-sm shadow">Pay with PayPal</button>
            <p className="text-[10px] text-brand-dark/50">Sandbox redirect not implemented.</p>
          </div>
        )}
        {method==='bank' && (
          <div className="space-y-3 text-sm">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-xs font-medium mb-1">Account Holder Name</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="Jane Doe" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Routing Number</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="000000000" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Account Number</label>
                <input className="w-full border rounded px-3 py-2 text-sm" placeholder="••••••••" />
              </div>
            </div>
            <p className="text-[10px] text-brand-dark/50">Bank details are placeholders only.</p>
          </div>
        )}
      </div>
    </div>
  );
}
