import Image from 'next/image';
import clsx from 'classnames';

type ProductImageProps = {
  name: string;
  slug: string;
  imageUrl: string | null;
  className?: string;
  priority?: boolean;
};

// Map a core identifier in the slug to a representative emoji (light-weight visual element)
const ICON_MAP: Record<string, string> = {
  lavender: '💜',
  peppermint: '🌿',
  rose: '🌹',
  vetivert: '🪵',
  bergamot: '🍋',
  cinnamon: '🌶️',
  eucalyptus: '🌿',
  geranium: '🌺',
  'juniper-berry': '🫐',
  lemon: '🍋',
  lemongrass: '🌾',
  orange: '🍊',
  patchouli: '🌿',
  palmarosa: '🌸',
  rosemary: '🌿',
  'ylang-ylang': '🌼',
  jojoba: '🟡',
  coconut: '🥥'
};

function deriveIcon(slug: string): string | undefined {
  const key = Object.keys(ICON_MAP).find(k => slug.includes(k));
  return key ? ICON_MAP[key] : undefined;
}

function deriveCategoryLabel(slug: string): string {
  if (slug.includes('essential-oil')) return 'Essential Oil';
  if (slug.includes('carrier')) return 'Carrier Oil';
  return 'Oil';
}

export function ProductImage({ name, slug, imageUrl, className, priority }: ProductImageProps) {
  const src = imageUrl || '/images/placeholder-oil.png';
  const icon = deriveIcon(slug);
  const category = deriveCategoryLabel(slug);
  return (
    <div className={clsx('relative aspect-square w-full overflow-hidden rounded-md bg-gradient-to-br from-brand-cream to-white ring-1 ring-brand-light/40 shadow-sm', className)}>
      <Image
        src={src}
        alt={name}
        fill
        priority={priority}
        className="object-cover object-center transition-transform duration-300 group-hover:scale-105 scale-[1.02] [filter:saturate(0.85)_contrast(1.05)]"
        sizes="(max-width:768px) 50vw, (max-width:1200px) 25vw, 250px"
      />
      {/* Uniform soft wash overlay to harmonize disparate photo color palettes */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,rgba(255,255,255,0.35),transparent_60%)] mix-blend-overlay pointer-events-none" />
      <div className="absolute inset-0 bg-brand-dark/5 backdrop-[filter:brightness(1.03)] pointer-events-none" />
      {/* Top badge with icon */}
      <div className="absolute top-1 left-1 flex items-center gap-1 rounded-full bg-white/85 backdrop-blur-sm px-2 py-0.5 text-[10px] font-medium text-brand-dark shadow">
        {icon && <span aria-hidden>{icon}</span>}<span>{category}</span>
      </div>
      {/* Bottom label bar */}
      <div className="absolute bottom-0 w-full bg-gradient-to-t from-brand-dark/70 via-brand-dark/30 to-transparent px-2 pt-6 pb-2">
        <p className="text-[11px] leading-tight font-medium text-white/95 drop-shadow-sm line-clamp-2">{name}</p>
      </div>
    </div>
  );
}

export default ProductImage;
