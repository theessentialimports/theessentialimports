"use client";
import React from 'react';
import AddressSelector from './AddressSelector';
import { CheckoutCalculator } from './CheckoutCalculator';
import CollapsiblePanel from './CollapsiblePanel';

type Address = {
  id?: number;
  firstName?: string; lastName?: string;
  line1?: string; line2?: string | null;
  city?: string; state?: string; province?: string; postalCode?: string;
};

export function AddressAndTotals({ userLoggedIn, addresses }: { userLoggedIn: boolean; addresses: Address[] }) {
  const [chosen, setChosen] = React.useState<Address | null>(null);
  const [totalsOpen, setTotalsOpen] = React.useState(false);

  function handleAddress(addr: Address) {
    setChosen(addr);
    // auto open totals panel
    setTotalsOpen(true);
  }
  return (
    <div className="space-y-8">
      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
        <div className="max-w-6xl mx-auto">
          <CollapsiblePanel title="1. Shipping Address" defaultOpen variant="banner">
        <AddressSelector
          userLoggedIn={userLoggedIn}
          existingAddresses={addresses as any}
          onAddressResolved={handleAddress}
        />
          </CollapsiblePanel>
        </div>
      </div>
      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen">
        <div className="max-w-6xl mx-auto">
          <CollapsiblePanel
        title="2. Tax & Delivery Estimate"
        open={totalsOpen}
        onOpenChange={setTotalsOpen}
        disabled={!chosen}
        variant="banner"
      >
        {!chosen && <div className="text-xs text-brand-dark/60">Select an address above to view tax & shipping.</div>}
        {chosen && (
          <div className="animate-fade-in">
            <CheckoutCalculator userLoggedIn={userLoggedIn} quoteOnly presetProvince={(chosen.province || chosen.state || 'ON')} />
          </div>
        )}
          </CollapsiblePanel>
        </div>
      </div>
    </div>
  );
}

export default AddressAndTotals;
