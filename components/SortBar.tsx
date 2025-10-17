import Link from 'next/link';
import classNames from 'classnames';

interface SortBarProps {
  basePath: string; // e.g. /categories/essential-oils
  currentSort?: string | null;
  className?: string;
}

const OPTIONS: { value: string; label: string }[] = [
  { value: 'new', label: 'Newest' },
  { value: 'price-asc', label: 'Price ↑' },
  { value: 'price-desc', label: 'Price ↓' }
];

export function SortBar({ basePath, currentSort, className }: SortBarProps) {
  return (
    <div className={classNames('flex items-center gap-3 flex-wrap text-sm', className)}>
      <span className="text-brand-dark/60 mr-1">Sort:</span>
      {OPTIONS.map(opt => {
        const isActive = (currentSort || 'new') === opt.value;
        const href = opt.value === 'new' ? basePath : `${basePath}?sort=${opt.value}`;
        return (
          <Link
            key={opt.value}
            href={href}
            className={classNames(
              'px-3 py-1.5 rounded-full border transition text-xs font-medium tracking-wide',
              isActive
                ? 'bg-brand-accent border-brand-accent text-white shadow'
                : 'border-brand-light/50 text-brand-dark/70 hover:bg-brand-light/20'
            )}
            aria-current={isActive ? 'true' : undefined}
          >
            {opt.label}
          </Link>
        );
      })}
    </div>
  );
}

export default SortBar;