import { prisma } from '../lib/prisma';
import { ProductCard } from './ProductCard';

// Keep a lean shape consistent with ProductCard expectations
type FeaturedProduct = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  priceCents: number;
  imageUrl: string | null;
};

const FEATURED_ORDER = [
  'eucalyptus-essential-oil',
  'lavender-essential-oil',
  'juniper-berry-essential-oil',
  'ylang-ylang-essential-oil'
];

export async function BestSellers() {
  // Fetch featured products limited to the curated order list
  const productsRaw: FeaturedProduct[] = await prisma.product.findMany({
    where: { isFeatured: true, slug: { in: FEATURED_ORDER } },
    select: { id: true, name: true, slug: true, shortDescription: true, priceCents: true, imageUrl: true }
  });

  // Preserve requested manual order and trim to list length
  const products = productsRaw
    .filter(p => FEATURED_ORDER.includes(p.slug))
    .sort((a, b) => FEATURED_ORDER.indexOf(a.slug) - FEATURED_ORDER.indexOf(b.slug))
    .slice(0, FEATURED_ORDER.length);

  if (!products.length) return null;

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex gap-4 min-w-max">
        {products.map(p => (
          <div key={p.id} className="w-48 flex-shrink-0">
            {/* Reuse ProductCard in dense mode to ensure consistent 'Select Size' CTA */}
            <ProductCard product={p as any} dense />
          </div>
        ))}
      </div>
    </div>
  );
}
