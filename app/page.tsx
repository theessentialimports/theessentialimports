import { prisma } from '../lib/prisma';
import { ProductCard } from '../components/ProductCard';
import { HeroBanner } from '../components/HeroBanner';
import { SpotlightCarousel } from '../components/SpotlightCarousel';
import { CategoryNav } from '../components/CategoryNav';

export default async function HomePage() {
  const productsRaw = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: { variants: { orderBy: { priceCents: 'asc' }, select: { priceCents: true } } }
  });
  // Group yellow-toned product images (lemon, bergamot, ylang ylang) together for visual harmony
  const prioritySlugs = ['lemon-essential-oil', 'bergamot-essential-oil', 'ylang-ylang-essential-oil'];
  const priority: any[] = [];
  const rest: any[] = [];
  for (const p of productsRaw) {
    if (prioritySlugs.includes(p.slug)) priority.push(p); else rest.push(p);
  }
  // Preserve original relative ordering within each bucket
  const products = [...priority, ...rest];
  return (
  <div className="space-y-14">
    <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
      <HeroBanner />
    </div>
  <SpotlightCarousel />
  {/* Inline category nav for quick filtering navigation */}
  <CategoryNav homeFilter />
      <section className="space-y-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-brand-dark">All Products</h2>
          <a href="/categories" className="text-sm text-brand-accent hover:underline">Browse categories →</a>
        </div>
        <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {products.map((p: any) => (
            <ProductCard
              key={p.id}
              product={p}
              dense
              fromPriceCents={p.variants?.length ? p.variants[0].priceCents : undefined}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
