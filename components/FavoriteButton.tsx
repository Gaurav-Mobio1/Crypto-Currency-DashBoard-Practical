'use client';

import { memo } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { toggleFavorite } from '@/features/favorites/favoritesSlice';

interface FavoriteButtonProps {
  coinId: string;
  className?: string;
}

/**
 * Favorite button component with star icon
 * Allows users to add/remove coins from favorites
 */
const FavoriteButton = memo(function FavoriteButton({
  coinId,
  className = '',
}: FavoriteButtonProps) {
  const dispatch = useAppDispatch();
  const favorites = useAppSelector((state) => state.favorites.coinIds);
  const isFavorite = favorites.includes(coinId);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent event bubbling
    dispatch(toggleFavorite(coinId));
  };

  return (
    <button
      onClick={handleClick}
      className={`transition-all hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded ${
        isFavorite ? 'text-yellow-400' : 'text-gray-400 hover:text-yellow-300'
      } ${className}`}
      aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <svg
        className="h-5 w-5"
        fill={isFavorite ? 'currentColor' : 'none'}
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
        />
      </svg>
    </button>
  );
});

export default FavoriteButton;

