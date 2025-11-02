'use client';

import { useState, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setSearchQuery } from '@/features/coins/coinsSlice';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * Search bar component for filtering coins by name or symbol
 */
export default function SearchBar() {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.coins.searchQuery);
  const [localQuery, setLocalQuery] = useState(searchQuery);

  // Debounced search handler
  const handleChange = useCallback(
    (value: string) => {
      setLocalQuery(value);
      // Dispatch search query update
      dispatch(setSearchQuery(value));
    },
    [dispatch]
  );

  const handleClear = () => {
    setLocalQuery('');
    dispatch(setSearchQuery(''));
  };

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
        <Input
          type="text"
          placeholder="Search coins by name or symbol..."
          value={localQuery}
          onChange={(e) => handleChange(e.target.value)}
          className="pl-10 pr-10 h-11 bg-background border-input focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
        />
        {localQuery && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClear}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted rounded-full"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5 text-muted-foreground" />
          </Button>
        )}
      </div>
      {localQuery && (
        <p className="text-xs text-muted-foreground mt-1.5 px-1">
          Searching for: <span className="font-medium text-foreground">"{localQuery}"</span>
        </p>
      )}
    </div>
  );
}
