import { getCurrentUser } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { AuthForms } from '../../components/AuthForms';

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect('/profile');
  return (
    <div className="max-w-4xl mx-auto py-10 px-4">
      <h1 className="text-3xl font-display tracking-wide mb-6">Account Access</h1>
      <AuthForms />
      <div className="mt-4 text-xs text-brand-dark/60">
        <a href="/password/reset/request" className="text-brand-accent hover:underline">Forgot your password?</a>
      </div>
    </div>
  );
}
