"use client";
import { useRouter } from 'next/navigation';
import AddressManager from './AddressManager';

export default function AddressManagerWrapper({ addresses }: { addresses: any[] }) {
  const router = useRouter();
  return <AddressManager addresses={addresses} onAdded={() => router.refresh()} />;
}