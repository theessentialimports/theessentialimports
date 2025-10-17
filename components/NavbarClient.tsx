'use client';

import * as React from 'react';
import Link from 'next/link';
import { ShoppingCart, Menu, X } from 'lucide-react';

interface NavClientProps {
  count: number;
  user: any;
}

export default function NavClient({ count, user }: NavClientProps) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    function onResize() { if (window.innerWidth >= 1024) setOpen(false); }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const links = (
    <>
      <Link href="/" className="hover:text-brand-accent transition px-2 py-1 rounded lg:px-0">Home</Link>
      <Link href="/about" className="hover:text-brand-accent transition px-2 py-1 rounded lg:px-0">About</Link>
      <Link href="/categories" className="hover:text-brand-accent transition px-2 py-1 rounded lg:px-0">Catalog</Link>
      {user ? (
        <Link href="/profile" className="hover:text-brand-accent transition px-2 py-1 rounded lg:px-0">Profile</Link>
      ) : (
        <Link href="/login" className="hover:text-brand-accent transition px-2 py-1 rounded lg:px-0">Login</Link>
      )}
      <Link href="/cart" className="relative hover:text-brand-accent transition flex items-center gap-1 px-2 py-1 rounded lg:px-0">
        <ShoppingCart size={18} /> <span className="hidden sm:inline">Cart</span>
        {count > 0 && (
          <span className="absolute -top-2 -right-3 bg-brand-accent text-white text-[10px] leading-none px-1.5 py-1 rounded-full font-semibold shadow">{count}</span>
        )}
      </Link>
    </>
  );

  return (
    <nav className="sticky top-0 z-50 w-full bg-brand-dark text-brand-cream shadow-sm backdrop-blur supports-[backdrop-filter]:bg-brand-dark/95">
      <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-lg sm:text-xl tracking-wide whitespace-nowrap">
          <span className="text-brand-accent">the</span>essential<span className="text-brand-accent">Imports</span>
        </Link>
        <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {links}
        </div>
        <button
          type="button"
            aria-label="Toggle navigation menu"
          className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-md border border-brand-cream/10 bg-brand-dark/60 hover:bg-brand-accent/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/50"
          onClick={() => setOpen(o => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <div className={`lg:hidden overflow-hidden transition-[max-height] duration-300 ${open ? 'max-h-[420px]' : 'max-h-0'}`}>
        <div className="px-4 pb-4 flex flex-col gap-1 text-sm font-medium border-t border-brand-cream/10">
          {links}
        </div>
      </div>
    </nav>
  );
}
