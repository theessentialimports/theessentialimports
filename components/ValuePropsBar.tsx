export function ValuePropsBar() {
  const props = [
    { label: 'GC/MS Tested', desc: 'Verified purity per batch' },
    { label: 'Traceable', desc: 'Origin + harvest transparency' },
    { label: 'Ethically Sourced', desc: 'Fair & responsible procurement' },
    { label: 'Small Batch', desc: 'Fresh, potent, aromatic' }
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 rounded-xl border border-brand-light/40 bg-white/70 backdrop-blur p-4 md:p-6 text-center">
      {props.map(p => (
        <div key={p.label} className="space-y-1">
          <div className="text-xs font-semibold tracking-wide text-brand-accent uppercase">{p.label}</div>
          <p className="text-[11px] text-brand-dark/70 leading-snug">{p.desc}</p>
        </div>
      ))}
    </div>
  );
}
