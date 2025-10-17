import Link from 'next/link';
// Using a minimal Product shape to avoid relying on generated type export issues
type ProductShape = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  priceCents: number; // legacy/base price (may be highest or default)
  imageUrl: string | null;
};
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: ProductShape;
  fromPriceCents?: number; // minimal variant price (if variants exist)
  showFromLabel?: boolean; // force show "From" even if equal
  dense?: boolean; // compact layout variant for tighter grids
}

// Removed direct AddToCart functionality; selection happens on product page
export function ProductCard({ product, fromPriceCents, showFromLabel = false, dense = false }: ProductCardProps) {
  const src = product.imageUrl || '/images/placeholder-oil.png';
  const effectiveFrom = fromPriceCents ?? product.priceCents;
  const showFrom = showFromLabel || (fromPriceCents !== undefined && fromPriceCents < product.priceCents);
  return (
  <div className={"group relative border border-brand-light/40 rounded-xl bg-white/95 backdrop-blur-sm hover:shadow-md hover:border-brand-light/60 transition flex flex-col focus-within:ring-2 focus-within:ring-brand-accent/30 " + (dense ? 'p-3' : 'p-4') }>
      {/* subtle gradient hover wash */}
      <div className="pointer-events-none absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition bg-[radial-gradient(circle_at_70%_30%,rgba(193,127,46,0.08),rgba(255,255,255,0))]" />
      <Link href={`/product/${product.slug}`} className="block mb-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 rounded-md">
        <ProductImage name={product.name} slug={product.slug} imageUrl={src} />
      </Link>
      <h3 className={(dense ? 'text-[13px]' : 'text-[14px]') + " font-medium text-brand-dark group-hover:text-brand-accent transition-colors line-clamp-2 mb-1 tracking-tight"}>
        {product.name}
      </h3>
      {product.shortDescription && (
        <p className={(dense ? 'text-[11px] mb-1' : 'text-[13px] mb-2') + " leading-snug text-brand-dark/70 line-clamp-2"}>{product.shortDescription}</p>
      )}
      <div className="mt-auto pt-1">
        <Link
          href={`/product/${product.slug}`}
          className={(dense ? 'px-2 py-1' : 'px-3 py-2') + " w-full inline-flex items-center justify-center text-[10px] uppercase tracking-wide font-medium rounded-md border border-brand-accent/70 text-brand-accent hover:bg-brand-accent hover:text-white active:scale-[0.97] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40"}
        >
          Select Size
        </Link>
      </div>
    </div>
  );
}
