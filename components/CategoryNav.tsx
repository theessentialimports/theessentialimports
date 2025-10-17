import Link from 'next/link';
import { prisma } from '../lib/prisma';

interface CategoryNavProps {
  activeSlug?: string;
  /** When true, links point to home with ?cat= slug to filter in-place instead of navigating to category pages */
  homeFilter?: boolean;
}

export async function CategoryNav({ activeSlug, homeFilter = false }: CategoryNavProps = {}) {
  const categories = await prisma.category.findMany();
  const order = ['essential-oils', 'luxury-oils', 'carrier-oils'];
  const ordered = categories.sort((a: typeof categories[number], b: typeof categories[number]) => order.indexOf(a.slug) - order.indexOf(b.slug));
  return (
    <div className="flex flex-wrap gap-3 py-4">
      {ordered.map((c: typeof categories[number]) => {
        const isActive = c.slug === activeSlug;
        const href = homeFilter ? `/?cat=${c.slug}` : `/categories/${c.slug}`;
        return (
          <Link
            key={c.id}
            href={href}
            className={
              `rounded-full px-4 py-2 text-sm transition border ${
                isActive
                  ? 'bg-brand-accent border-brand-accent text-white shadow'
                  : 'bg-brand-light/20 border-brand-light/40 text-brand-dark hover:bg-brand-light/30'
              }`
            }
          >
            {c.name}
          </Link>
        );
      })}
    </div>
  );
}
