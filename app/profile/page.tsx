import { getCurrentUser, clearUserCookie } from '../../lib/auth';
import { prisma } from '../../lib/prisma';
import { redirect } from 'next/navigation';
import { BestSellers } from '../../components/BestSellers';
import AccountOverview from '../../components/AccountOverview';
import AddressManagerWrapper from '../../components/AddressManagerWrapper';
import { revalidatePath } from 'next/cache';

async function logoutAction() {
  'use server';
  clearUserCookie();
  redirect('/');
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  const addresses = await prisma.address.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });

  return (
    <div className="max-w-5xl mx-auto py-10 px-4 space-y-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-display tracking-tight">Your Account</h1>
        <p className="text-sm text-brand-dark/70">Manage your personal information and saved shipping addresses.</p>
      </header>
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-xl border border-brand-light/50 bg-white/80 p-6 shadow-sm">
          <AccountOverview user={user as any} />
          <div className="pt-6 border-t mt-6">
            <form action={logoutAction}>
              <button className="text-xs font-medium tracking-wide uppercase text-brand-accent hover:underline" type="submit">Logout</button>
            </form>
          </div>
        </div>
        <div className="rounded-xl border border-brand-light/50 bg-white/80 p-6 shadow-sm">
          <AddressManagerWrapper addresses={addresses as any} />
        </div>
      </div>
      <section className="space-y-4">
        <h2 className="text-xl font-display tracking-tight">Best Sellers</h2>
        <BestSellers />
      </section>
    </div>
  );
}
