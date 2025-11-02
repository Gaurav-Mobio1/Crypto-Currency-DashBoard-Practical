'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAppDispatch } from '@/store/hooks';
import { setCoins } from '@/features/coins/coinsSlice';
import { setFavorites } from '@/features/favorites/favoritesSlice';
import SearchBar from './SearchBar';
import SortDropdown from './SortDropdown';
import CoinTable from './CoinTable';
import LiveFeedModal from './LiveFeedModal';
import type { Coin } from '@/types/coin';

interface CoinListClientProps {
  initialCoins: Coin[];
}

/**
 * Client component for the coin list page
 * Hydrates Redux store with SSR data and manages UI state
 */
export default function CoinListClient({
  initialCoins,
}: CoinListClientProps) {
  const dispatch = useAppDispatch();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Hydrate Redux store with SSR data on mount
  useEffect(() => {
    // Initialize coins from SSR data
    dispatch(setCoins(initialCoins));

    // Load favorites from localStorage
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('crypto_favorites');
        if (stored) {
          const favorites = JSON.parse(stored);
          dispatch(setFavorites(favorites));
        }
      } catch (error) {
        console.error('Error loading favorites:', error);
      }
    }
  }, [dispatch, initialCoins]);

  return (
    <div className="space-y-6">
      {/* Header with controls */}
      <div className="flex flex-col gap-4 bg-card border rounded-lg p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex-1 w-full sm:w-auto">
            <SearchBar />
          </div>
          <div className="flex gap-3 items-center flex-wrap">
            <SortDropdown />
            <Button
              variant="default"
              onClick={() => setIsModalOpen(true)}
              className="shadow-sm"
            >
              Live Feed
            </Button>
          </div>
        </div>
      </div>

      {/* Coin table */}
      <CoinTable />

      {/* Live Feed Modal */}
      <LiveFeedModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
