import { prisma } from '../../../lib/prisma';
import { notFound } from 'next/navigation';
import { addToCart } from '../../../lib/cart';
import Image from 'next/image';
import { VariantSelectorServer } from '../../../components/VariantSelectorServer';

// Force dynamic rendering so that newly added variants (after initial build) appear without needing a manual re-build.
export const dynamic = 'force-dynamic';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props) {
  const product = await prisma.product.findUnique({ where: { slug: params.slug } });
  return { title: product ? `${product.name} | theessentialImports` : 'Product | theessentialImports' };
}

export default async function ProductPage({ params }: Props) {
  const product = await prisma.product.findUnique({ where: { slug: params.slug }, include: { variants: { orderBy: { sortOrder: 'asc' } } } });
  if (!product) return notFound();
  const hasVariants = product.variants.length > 0;
  return (
    <div className="grid md:grid-cols-2 gap-10">
      <div className="relative aspect-square rounded overflow-hidden bg-brand-light/10">
        <Image
          src={product.imageUrl || '/images/placeholder-oil.png'}
          alt={product.name}
          fill
          priority
          className="object-cover object-center"
          sizes="(max-width:768px) 100vw, 50vw"
        />
      </div>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl mb-2">{product.name}</h1>
          {!hasVariants && (
            <p className="text-brand-accent font-semibold text-xl">${(product.priceCents / 100).toFixed(2)}</p>
          )}
        </div>
        {product.shortDescription && <p className="text-brand-dark/80">{product.shortDescription}</p>}
        {product.description && <p className="text-sm leading-relaxed text-brand-dark/70 whitespace-pre-line">{product.description}</p>}
        <dl className="grid grid-cols-2 gap-4 text-sm">
          {product.origin && <div><dt className="font-medium">Origin</dt><dd>{product.origin}</dd></div>}
          {product.aromaProfile && <div><dt className="font-medium">Aroma</dt><dd>{product.aromaProfile}</dd></div>}
          {product.unitSize && <div><dt className="font-medium">Size</dt><dd>{product.unitSize}</dd></div>}
        </dl>
        {hasVariants ? (
          <VariantSelectorServer variants={product.variants as any} productId={product.id} />
        ) : (
          <form action={async () => { 'use server'; await addToCart(product.id, 1); }}>
            <button type="submit" className="bg-brand-dark text-brand-cream px-6 py-3 rounded-md hover:bg-brand-accent transition">Add to Cart</button>
          </form>
        )}
      </div>
    </div>
  );
}
