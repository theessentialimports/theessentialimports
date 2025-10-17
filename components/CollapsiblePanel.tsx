"use client";
import React from 'react';
import { ChevronDown } from 'lucide-react';

type CollapsiblePanelProps = {
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
  onToggle?(open: boolean): void;
  disabled?: boolean;
  open?: boolean; // controlled state
  onOpenChange?(open: boolean): void; // controlled setter
  variant?: 'panel' | 'banner';
};

export function CollapsiblePanel({ title, defaultOpen, children, onToggle, disabled, open, onOpenChange, variant = 'panel' }: CollapsiblePanelProps) {
  const [internalOpen, setInternalOpen] = React.useState(!!defaultOpen);
  const isControlled = open !== undefined;
  const currentOpen = isControlled ? open : internalOpen;
  function toggle() {
    if (disabled) return;
    const next = !currentOpen;
    if (isControlled) {
      onOpenChange?.(next);
    } else {
      setInternalOpen(next);
    }
    onToggle?.(next);
  }
  const baseClasses = variant === 'banner'
    ? 'w-full border-y border-brand-accent/25 bg-gradient-to-r from-brand-accent/10/60 via-white to-white shadow-sm'
    : 'border rounded-xl bg-white/85 backdrop-blur-sm shadow-sm';
  const headerPadding = variant === 'banner' ? 'px-4 md:px-8 py-5' : 'px-5 py-4';
  const titleClasses = variant === 'banner' ? 'text-lg md:text-xl font-semibold' : 'font-semibold';
  return (
    <div className={`${baseClasses} transition ${disabled ? 'opacity-70 pointer-events-none select-none' : ''}`}> 
      <button type="button" onClick={toggle} className={`w-full flex items-center justify-between ${headerPadding} text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-accent/40 animate-fade-in`}>
        <span className={`${titleClasses} text-brand-dark tracking-tight`}>{title}</span>
        <ChevronDown size={20} className={`transition-transform ${currentOpen ? 'rotate-180' : ''} text-brand-dark/70`} />
      </button>
  <div className={`grid transition-all duration-300 ease-in-out ${currentOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'} ${variant === 'banner' ? 'px-4 md:px-8' : 'px-5'} ${currentOpen ? 'animate-scale-in' : ''}`}>
        <div className="overflow-hidden">
          <div className="pb-5 pt-1 text-sm text-brand-dark/80">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CollapsiblePanel;
