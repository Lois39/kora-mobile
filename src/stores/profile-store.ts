import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { Address } from '@/data/types';

import { persistStorage } from './storage';

interface ProfileState {
  name: string;
  addresses: Address[];
  setName: (name: string) => void;
  saveAddress: (address: Address) => void;
  removeAddress: (id: string) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      name: '',
      addresses: [],
      setName: (name) => set({ name: name.trim() }),
      saveAddress: (address) =>
        set((s) => ({
          addresses: s.addresses.some((a) => a.id === address.id)
            ? s.addresses.map((a) => (a.id === address.id ? address : a))
            : [address, ...s.addresses],
        })),
      removeAddress: (id) => set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),
    }),
    { name: 'kora.profile.v2', storage: persistStorage, version: 1 },
  ),
);
