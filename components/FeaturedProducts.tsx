import { prisma } from '../lib/prisma';
import { ProductCard } from './ProductCard';

export async function FeaturedProducts() {
  const products = await prisma.product.findMany({
    where: { isFeatured: true },
    orderBy: { name: 'asc' },
    take: 8
  });
  if (!products.length) return null;
  return (
    <section className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold tracking-tight text-brand-dark">Featured Selection</h2>
        <a href="/categories" className="text-sm text-brand-accent hover:underline">Browse all →</a>
      </div>
      <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((p: any) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
