export function HeroBanner() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-light/40 via-white to-brand-light/10 py-12 md:py-20">
      <div className="absolute inset-0 pointer-events-none [mask-image:radial-gradient(circle_at_30%_30%,black,transparent)] bg-[url('/images/rose.jpg')] bg-cover bg-center opacity-10" />
      <div className="relative max-w-6xl mx-auto px-6 md:px-10 space-y-8">
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-tight tracking-tight text-brand-dark">
          Elevate Your Ritual With<br /><span className="text-brand-accent">Rare & Authentic Oils</span>
        </h1>
        <p className="text-lg md:text-xl text-brand-dark/70">Small-batch sourced, purity verified, and artisan curated—so every drop performs.</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <a href="/categories" className="px-6 py-3 rounded-md bg-brand-accent text-white font-medium shadow hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-brand-accent/40">Browse Catalog</a>
          <a href="/about" className="px-6 py-3 rounded-md bg-brand-dark/90 text-white font-medium hover:bg-brand-dark focus:outline-none focus:ring-2 focus:ring-brand-dark/40">Our Story</a>
        </div>
        <div className="pt-6 grid grid-cols-2 sm:grid-cols-4 gap-4 md:gap-6">
          {[
            { title: 'GC/MS Tested', subtitle: 'Verified purity per batch' },
            { title: 'Traceable', subtitle: 'Origin & harvest transparency' },
            { title: 'Ethically Sourced', subtitle: 'Fair & responsible procurement' },
            { title: 'Small Batch', subtitle: 'Fresh • Potent • Aromatic' }
          ].map(v => (
            <div key={v.title} className="space-y-1">
              <div className="text-[11px] font-semibold tracking-wide uppercase text-brand-accent/90">{v.title}</div>
              <p className="text-[11px] leading-snug text-brand-dark/60 max-w-[12ch] sm:max-w-none">{v.subtitle}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
