import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * Favorites slice to manage favorite coin IDs
 * Persists favorites to localStorage for persistence across sessions
 */

// Save favorites to localStorage
const saveFavoritesToStorage = (favorites: string[]) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('crypto_favorites', JSON.stringify(favorites));
  } catch {
    // Silently fail if localStorage is not available
  }
};

interface FavoritesState {
  coinIds: string[];
}

// Always start with empty array to prevent hydration mismatch
// Favorites will be loaded in useEffect on client side
const initialState: FavoritesState = {
  coinIds: [],
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    /**
     * Toggle favorite status of a coin
     */
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const coinId = action.payload;
      const index = state.coinIds.indexOf(coinId);
      
      if (index === -1) {
        // Add to favorites
        state.coinIds.push(coinId);
      } else {
        // Remove from favorites
        state.coinIds.splice(index, 1);
      }
      
      // Persist to localStorage
      saveFavoritesToStorage(state.coinIds);
    },
    /**
     * Add a coin to favorites
     */
    addFavorite: (state, action: PayloadAction<string>) => {
      const coinId = action.payload;
      if (!state.coinIds.includes(coinId)) {
        state.coinIds.push(coinId);
        saveFavoritesToStorage(state.coinIds);
      }
    },
    /**
     * Remove a coin from favorites
     */
    removeFavorite: (state, action: PayloadAction<string>) => {
      const coinId = action.payload;
      const index = state.coinIds.indexOf(coinId);
      if (index !== -1) {
        state.coinIds.splice(index, 1);
        saveFavoritesToStorage(state.coinIds);
      }
    },
    /**
     * Initialize favorites from SSR or localStorage
     */
    setFavorites: (state, action: PayloadAction<string[]>) => {
      state.coinIds = action.payload;
      saveFavoritesToStorage(state.coinIds);
    },
  },
});

export const { toggleFavorite, addFavorite, removeFavorite, setFavorites } =
  favoritesSlice.actions;

export default favoritesSlice.reducer;

