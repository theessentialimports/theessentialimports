import Link from 'next/link';
import RequestResetForm from './RequestResetForm';

export const metadata = { title: 'Request Password Reset' };

export default function RequestPasswordResetPage() {
  return (
    <div className="max-w-md mx-auto py-10 px-4 space-y-6">
      <h1 className="text-2xl font-display tracking-tight">Reset your password</h1>
      <p className="text-sm text-brand-dark/70">Enter the email address associated with your account. If it exists, we will send a password reset link.</p>
      <RequestResetForm />
      <p className="text-xs text-brand-dark/60">Remembered it? <Link href="/login" className="text-brand-accent hover:underline">Back to login</Link></p>
    </div>
  );
}
