import { prisma } from '../lib/prisma';
import { ProductImage } from './ProductImage';

export async function OilHighlights() {
  // Pick a curated subset by slug for benefits demonstration
  const highlightSlugs = [
    'lavender-essential-oil',
    'peppermint-essential-oil',
    'rose-essential-oil',
    'ylang-ylang-essential-oil',
    'vetivert-essential-oil',
    'coconut-oil'
  ];
  type HighlightProduct = { id: number; name: string; slug: string; shortDescription: string | null; imageUrl: string | null };
  const products: HighlightProduct[] = await prisma.product.findMany({
    where: { slug: { in: highlightSlugs } },
    select: { id: true, name: true, slug: true, shortDescription: true, imageUrl: true }
  });
  const ordered = products.sort((a: HighlightProduct, b: HighlightProduct)=> highlightSlugs.indexOf(a.slug) - highlightSlugs.indexOf(b.slug));
  const BENEFITS: Record<string, string> = {
    'lavender-essential-oil': 'Calming sleep support & skin soothing',
    'peppermint-essential-oil': 'Cooling clarity & focus energizer',
    'rose-essential-oil': 'Emotional balance & premium floral heart',
    'ylang-ylang-essential-oil': 'Exotic depth for sensual blends',
    'vetivert-essential-oil': 'Earthy grounding base for perfumery',
    'coconut-oil': 'Lightweight carrier enhancing absorption'
  };
  if (!ordered.length) return null;
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between pr-2">
        <h2 className="text-xl font-semibold tracking-tight text-brand-dark">Oil Highlights</h2>
        <a href="/categories" className="text-sm text-brand-accent hover:underline">View all</a>
      </div>
      <div className="overflow-x-auto -mx-1 pb-2">
        <div className="flex gap-4 px-1 min-w-max">
          {ordered.map((p: HighlightProduct) => (
            <div key={p.id} className="w-56 flex-shrink-0 group bg-white/90 backdrop-blur border border-brand-light/40 rounded-lg p-3 flex flex-col">
              <div className="mb-2">
                <ProductImage name={p.name} slug={p.slug} imageUrl={p.imageUrl} />
              </div>
              <h3 className="font-medium text-sm text-brand-dark line-clamp-2 mb-1">{p.name}</h3>
              <p className="text-[11px] text-brand-dark/70 line-clamp-3 mb-2">{BENEFITS[p.slug]}</p>
              <a href={`/product/${p.slug}`} className="mt-auto text-xs font-medium text-brand-accent hover:underline">Learn more →</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
