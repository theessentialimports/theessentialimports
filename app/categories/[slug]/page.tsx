import { prisma } from '../../../lib/prisma';
import { notFound } from 'next/navigation';
import { ProductCard } from '../../../components/ProductCard';
import { CategoryNav } from '../../../components/CategoryNav';
import SortBar from '../../../components/SortBar';
import { headers } from 'next/headers';

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props) {
  const category = await prisma.category.findUnique({ where: { slug: params.slug } });
  return { title: category ? `${category.name} | theessentialImports` : 'Category | theessentialImports' };
}

export default async function CategoryPage({ params }: Props) {
  const category = await prisma.category.findUnique({ where: { slug: params.slug } });
  if (!category) return notFound();

  // Determine sorting from query (headers workaround in server component)
  const hdrs = headers();
  const url = hdrs.get('x-url') || ''; // if middleware sets x-url; fallback parse not implemented
  let sortParam: string | null = null;
  if (url) {
    try {
      const u = new URL(url, 'http://dummy');
      sortParam = u.searchParams.get('sort');
    } catch {}
  }

  // Basic sort mapping
  let orderBy: any = { createdAt: 'desc' };
  if (sortParam === 'price-asc') orderBy = { priceCents: 'asc' };
  else if (sortParam === 'price-desc') orderBy = { priceCents: 'desc' };

  const products = await prisma.product.findMany({
    where: { categoryId: category.id },
    orderBy,
    include: { variants: { orderBy: { priceCents: 'asc' }, select: { priceCents: true } } }
  });
  return (
  <div className="space-y-5">
      <CategoryNav activeSlug={category.slug} />
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl tracking-tight">{category.name}</h1>
            {category.description && <p className="text-brand-dark/70 max-w-2xl mt-2 text-sm leading-relaxed">{category.description}</p>}
          </div>
          <SortBar basePath={`/categories/${category.slug}`} currentSort={sortParam} />
        </div>
      </div>
      <div className="grid gap-6 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p: any) => (
          <ProductCard
            key={p.id}
            product={p}
            dense
            fromPriceCents={p.variants?.length ? p.variants[0].priceCents : undefined}
          />
        ))}
      </div>
    </div>
  );
}
