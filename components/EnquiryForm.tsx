"use client";
import { useState } from 'react';
import { z } from 'zod';

const schema = z.object({
  fullName: z.string().min(2, 'Required'),
  email: z.string().email('Invalid'),
  topic: z.string().min(2, 'Select a topic'),
  message: z.string().min(10, 'Too short')
});

type FormState = {
  fullName: string;
  email: string;
  topic: string;
  message: string;
};

const initial: FormState = { fullName: '', email: '', topic: '', message: '' };

export function EnquiryForm() {
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<number | null>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(err => ({ ...err, [name]: '' }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessId(null);
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed.error.flatten().fieldErrors)) {
        if (v && v.length) fieldErrors[k] = v[0];
      }
      setErrors(fieldErrors);
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data)
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrors({ form: 'Submission failed. Please try again.' });
      } else {
        setSuccessId(json.id);
        setForm(initial);
      }
    } catch (err) {
      setErrors({ form: 'Network error. Please retry.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-6 border rounded-md bg-white shadow-sm max-w-lg" noValidate>
      <h2 className="text-xl font-semibold">Customer Enquiry</h2>
      {errors.form && <p className="text-sm text-red-600" role="alert">{errors.form}</p>}
      {successId && <p className="text-sm text-green-600" role="status">Thank you! Your enquiry (#{successId}) has been received.</p>}
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="fullName">Full Name *</label>
        <input id="fullName" name="fullName" value={form.fullName} onChange={handleChange} required disabled={submitting}
               className="w-full rounded border px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-amber-300" />
        {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="email">Email *</label>
        <input id="email" type="email" name="email" value={form.email} onChange={handleChange} required disabled={submitting}
               placeholder="example@example.com" className="w-full rounded border px-3 py-2 text-sm focus:outline-none focus:ring focus:ring-amber-300" />
        {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="topic">Select Your Query *</label>
        <select id="topic" name="topic" value={form.topic} onChange={handleChange} required disabled={submitting}
                className="w-full rounded border px-3 py-2 text-sm bg-white focus:outline-none focus:ring focus:ring-amber-300">
          <option value="">Please Select</option>
          <option value="product">Product Information</option>
          <option value="bulk">Bulk / Wholesale Pricing</option>
          <option value="order">Order Status</option>
          <option value="shipping">Shipping & Delivery</option>
          <option value="other">Other</option>
        </select>
        {errors.topic && <p className="text-xs text-red-600 mt-1">{errors.topic}</p>}
      </div>
      <div>
        <label className="block text-sm font-medium mb-1" htmlFor="message">Your enquiry details *</label>
        <textarea id="message" name="message" value={form.message} onChange={handleChange} required disabled={submitting}
                  rows={5} className="w-full rounded border px-3 py-2 text-sm resize-y focus:outline-none focus:ring focus:ring-amber-300" />
        {errors.message && <p className="text-xs text-red-600 mt-1">{errors.message}</p>}
      </div>
      <div className="pt-2">
        <button type="submit" disabled={submitting} className="inline-flex items-center gap-2 rounded bg-amber-600 text-white px-5 py-2 text-sm font-medium hover:bg-amber-700 disabled:opacity-60 focus:outline-none focus:ring focus:ring-amber-300">
          {submitting && <span className="animate-pulse">…</span>} Submit Enquiry
        </button>
      </div>
    </form>
  );
}
