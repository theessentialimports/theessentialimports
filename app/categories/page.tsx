import { prisma } from '../../lib/prisma';
import Link from 'next/link';

export const metadata = { title: 'Browse Categories | theessentialImports' };

export default async function CategoriesPage() {
  const categories = await prisma.category.findMany({
    include: { products: { select: { id: true } } }
  });
  const order = ['essential-oils', 'luxury-oils', 'carrier-oils'];
  const ordered = categories.sort((a: typeof categories[number], b: typeof categories[number]) => order.indexOf(a.slug) - order.indexOf(b.slug));
  return (
  <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="font-display text-3xl tracking-tight text-brand-dark">Browse by Category</h1>
        <p className="text-sm text-brand-dark/70 max-w-2xl">Explore our curated range of essential, luxury, and carrier oils. Select a category to view detailed profiles and available sizes.</p>
      </header>
  <div className="grid gap-5 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {ordered.map((c: any) => {
          const count = c.products.length;
          return (
            <Link
              key={c.id}
              href={`/categories/${c.slug}`}
              className="group relative rounded-xl border border-brand-light/40 bg-white/95 p-5 flex flex-col transition hover:shadow-md hover:border-brand-light/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40"
            >
              <div className="absolute inset-0 rounded-xl pointer-events-none opacity-0 group-hover:opacity-100 transition bg-[radial-gradient(circle_at_70%_30%,rgba(193,127,46,0.09),rgba(255,255,255,0))]" />
              <div className="flex items-start justify-between gap-4">
                <h2 className="font-semibold text-lg text-brand-dark group-hover:text-brand-accent tracking-tight transition-colors">{c.name}</h2>
                <span className="text-[11px] font-medium uppercase tracking-wide text-brand-dark/60 bg-brand-light/20 px-2 py-1 rounded-full">{count} {count === 1 ? 'item' : 'items'}</span>
              </div>
              {c.description && (
                <p className="text-sm text-brand-dark/70 mt-3 line-clamp-4 leading-relaxed">{c.description}</p>
              )}
              <span className="mt-5 inline-flex items-center gap-1 text-brand-accent text-sm font-medium group-hover:translate-x-0.5 transition-transform">View {c.name} <span aria-hidden>→</span></span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
