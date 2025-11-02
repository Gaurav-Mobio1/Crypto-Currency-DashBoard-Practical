'use client';

import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSort } from '@/features/coins/coinsSlice';
import type { SortField, SortOrder } from '@/types/coin';

/**
 * Sort dropdown component for sorting coins by various fields
 */
export default function SortDropdown() {
  const dispatch = useAppDispatch();
  const { sortField, sortOrder } = useAppSelector((state) => state.coins);

  const handleFieldChange = (value: string) => {
    dispatch(setSort({ field: value as SortField, order: sortOrder }));
  };

  const toggleOrder = () => {
    const newOrder: SortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
    dispatch(setSort({ field: sortField, order: newOrder }));
  };

  return (
    <div className="flex gap-2 items-center relative z-10">
      <Select value={sortField} onValueChange={handleFieldChange}>
        <SelectTrigger className="min-w-[180px]">
          <SelectValue placeholder="Sort by" />
        </SelectTrigger>
        <SelectContent className="z-100 bg-white">
          <SelectItem value="market_cap_rank">
            Market Cap Rank
          </SelectItem>
          <SelectItem value="current_price">
            Price
          </SelectItem>
          <SelectItem value="market_cap">
            Market Cap
          </SelectItem>
          <SelectItem value="price_change_percentage_24h">
            24h Change
          </SelectItem>
        </SelectContent>
      </Select>
      
      <Button
        variant="outline"
        size="sm"
        onClick={toggleOrder}
        aria-label={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
        title={`Sort ${sortOrder === 'asc' ? 'Descending' : 'Ascending'}`}
        className="h-10 w-10 p-0"
      >
        {sortOrder === 'asc' ? (
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5 15l7-7 7 7"
            />
          </svg>
        ) : (
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        )}
      </Button>
    </div>
  );
}
