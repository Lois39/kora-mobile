import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { persistStorage } from './storage';

const MAX_RECENT_SEARCHES = 6;

interface AppState {
  hasOnboarded: boolean;
  recentSearches: string[];
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasOnboarded: false,
      recentSearches: [],
      completeOnboarding: () => set({ hasOnboarded: true }),
      resetOnboarding: () => set({ hasOnboarded: false }),
      addRecentSearch: (term) => {
        const clean = term.trim();
        if (clean.length < 2) return;
        set((s) => ({
          recentSearches: [
            clean,
            ...s.recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase()),
          ].slice(0, MAX_RECENT_SEARCHES),
        }));
      },
      clearRecentSearches: () => set({ recentSearches: [] }),
    }),
    { name: 'kora.app', storage: persistStorage, version: 1 },
  ),
);
