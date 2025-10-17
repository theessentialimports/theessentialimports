import Link from 'next/link';
import ConfirmForm from './ConfirmForm';

export const metadata = { title: 'Set New Password' };

export default function ConfirmPasswordResetPage({ searchParams }: { searchParams: { token?: string } }) {
  if (!searchParams.token) {
    return (
      <div className="max-w-md mx-auto py-10 px-4 space-y-4">
        <h1 className="text-2xl font-display tracking-tight">Invalid reset link</h1>
        <p className="text-sm text-brand-dark/70">The link is missing a token. Request a new one.</p>
        <Link href="/password/reset/request" className="text-brand-accent hover:underline text-sm">Request new link</Link>
      </div>
    );
  }
  return <ConfirmForm token={searchParams.token} />;
}
