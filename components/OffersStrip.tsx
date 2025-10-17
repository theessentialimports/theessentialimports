export function OffersStrip() {
  const offers = [
    { title: 'Free Shipping', detail: 'On orders over $49 (domestic)', icon: '🚚' },
    { title: 'Bundle & Save 15%', detail: 'Any 3 featured oils', icon: '🧴' },
    { title: 'New Batch Release', detail: 'Fresh Rose Oil distillation', icon: '🌹' },
    { title: 'Loyalty Coming Soon', detail: 'Earn points per ml', icon: '⭐' }
  ];
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between pr-2">
        <h2 className="text-xl font-semibold tracking-tight text-brand-dark">Current Highlights</h2>
      </div>
      <div className="overflow-x-auto -mx-1 pb-2">
        <div className="flex gap-4 px-1 min-w-max">
          {offers.map(o => (
            <div key={o.title} className="w-60 flex-shrink-0 rounded-lg border border-brand-light/40 bg-gradient-to-br from-white to-brand-light/20 p-4 shadow-sm hover:shadow-md transition">
              <div className="text-2xl mb-2" aria-hidden>{o.icon}</div>
              <h3 className="font-medium text-brand-dark text-sm mb-1">{o.title}</h3>
              <p className="text-[11px] leading-snug text-brand-dark/70">{o.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
