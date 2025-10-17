import { prisma } from '../lib/prisma';
import { ProductImage } from './ProductImage';

// A horizontally snapping carousel highlighting a curated narrative sequence of oils.
export async function SpotlightCarousel() {
  const spotlightSlugs = [
    'rose-essential-oil',
    'vetivert-essential-oil',
    'ylang-ylang-essential-oil',
    'lavender-essential-oil'
  ];
  type SpotlightProduct = { id: number; name: string; slug: string; shortDescription: string | null; imageUrl: string | null };
  const products: SpotlightProduct[] = await prisma.product.findMany({
    where: { slug: { in: spotlightSlugs } },
    select: { id: true, name: true, slug: true, shortDescription: true, imageUrl: true }
  });
  if (!products.length) return null;
  const ordered = products.sort((a: SpotlightProduct, b: SpotlightProduct)=> spotlightSlugs.indexOf(a.slug) - spotlightSlugs.indexOf(b.slug));
  const STORY: Record<string,string> = {
    'rose-essential-oil': 'Luxurious heart note prized for emotional uplift + skin rituals.',
    'vetivert-essential-oil': 'Deep, grounding base that anchors complex accords.',
    'ylang-ylang-essential-oil': 'Exotic floral sweetness adding sensual complexity.',
    'lavender-essential-oil': 'Versatile calming balance – bedtime + skin hero.'
  };
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between pr-2">
        <h2 className="text-2xl font-semibold tracking-tight text-brand-dark">Spotlight Oils</h2>
      </div>
      <div className="overflow-x-auto snap-x snap-mandatory -mx-4 px-4 pb-4">
        <div className="flex gap-6 min-w-max">
          {ordered.map((p: SpotlightProduct) => (
            <div key={p.id} className="snap-start w-[300px] flex-shrink-0 bg-white/90 backdrop-blur border border-brand-light/50 rounded-xl p-4 flex flex-col shadow-sm hover:shadow transition">
              <div className="mb-3 rounded-lg overflow-hidden">
                <ProductImage name={p.name} slug={p.slug} imageUrl={p.imageUrl} />
              </div>
              <h3 className="font-medium text-brand-dark text-base mb-1 line-clamp-2">{p.name}</h3>
              <p className="text-xs text-brand-dark/70 mb-3 line-clamp-3">{STORY[p.slug]}</p>
              <a className="text-xs font-medium text-brand-accent hover:underline mt-auto" href={`/product/${p.slug}`}>Explore →</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
