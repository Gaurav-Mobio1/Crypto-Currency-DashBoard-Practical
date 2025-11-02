import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import type { Coin, CoinDetail, SortField, SortOrder } from '@/types/coin';
import { COINGECKO_API_BASE } from '@/lib/config';

/**
 * Async thunk to fetch top coins from CoinGecko API
 * Used for SSR and client-side refetching
 */
export const fetchCoins = createAsyncThunk(
  'coins/fetchCoins',
  async (params: { per_page?: number; page?: number } = {}) => {
    const { per_page = 50, page = 1 } = params;
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${per_page}&page=${page}&sparkline=false`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch coins');
    }
    const data: Coin[] = await response.json();
    return data;
  }
);

/**
 * Async thunk to fetch detailed coin information by ID
 */
export const fetchCoinDetail = createAsyncThunk(
  'coins/fetchCoinDetail',
  async (coinId: string) => {
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch coin details');
    }
    const data: CoinDetail = await response.json();
    return data;
  }
);

/**
 * Async thunk to fetch historical price data for charts
 */
export const fetchCoinHistory = createAsyncThunk(
  'coins/fetchCoinHistory',
  async (params: { coinId: string; days: number }) => {
    const { coinId, days } = params;
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
    );
    if (!response.ok) {
      throw new Error('Failed to fetch coin history');
    }
    const data = await response.json();
    // Transform the data into a more usable format
    const prices: Array<[number, number]> = data.prices || [];
    return prices.map(([timestamp, price]) => ({ timestamp, price }));
  }
);

interface CoinsState {
  list: Coin[];
  filteredList: Coin[];
  detail: CoinDetail | null;
  history: Array<{ timestamp: number; price: number }>;
  searchQuery: string;
  sortField: SortField;
  sortOrder: SortOrder;
  loading: boolean;
  error: string | null;
  detailLoading: boolean;
  detailError: string | null;
  historyLoading: boolean;
  historyError: string | null;
}

const initialState: CoinsState = {
  list: [],
  filteredList: [],
  detail: null,
  history: [],
  searchQuery: '',
  sortField: 'market_cap_rank',
  sortOrder: 'asc',
  loading: false,
  error: null,
  detailLoading: false,
  detailError: null,
  historyLoading: false,
  historyError: null,
};

const coinsSlice = createSlice({
  name: 'coins',
  initialState,
  reducers: {
    /**
     * Set search query and filter the list
     */
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
      state.filteredList = filterAndSortCoins(
        state.list,
        action.payload,
        state.sortField,
        state.sortOrder
      );
    },
    /**
     * Set sort parameters and re-sort the filtered list
     */
    setSort: (
      state,
      action: PayloadAction<{ field: SortField; order: SortOrder }>
    ) => {
      state.sortField = action.payload.field;
      state.sortOrder = action.payload.order;
      state.filteredList = filterAndSortCoins(
        state.list,
        state.searchQuery,
        action.payload.field,
        action.payload.order
      );
    },
    /**
     * Initialize coins from SSR data
     */
    setCoins: (state, action: PayloadAction<Coin[]>) => {
      state.list = action.payload;
      state.filteredList = filterAndSortCoins(
        action.payload,
        state.searchQuery,
        state.sortField,
        state.sortOrder
      );
      state.loading = false;
      state.error = null;
    },
    /**
     * Clear coin detail when navigating away
     */
    clearDetail: (state) => {
      state.detail = null;
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch coins
      .addCase(fetchCoins.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCoins.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
        state.filteredList = filterAndSortCoins(
          action.payload,
          state.searchQuery,
          state.sortField,
          state.sortOrder
        );
        state.error = null;
      })
      .addCase(fetchCoins.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch coins';
      })
      // Fetch coin detail
      .addCase(fetchCoinDetail.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
      })
      .addCase(fetchCoinDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.detail = action.payload;
        state.detailError = null;
      })
      .addCase(fetchCoinDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.detailError = action.error.message || 'Failed to fetch coin details';
      })
      // Fetch coin history
      .addCase(fetchCoinHistory.pending, (state) => {
        state.historyLoading = true;
        state.historyError = null;
      })
      .addCase(fetchCoinHistory.fulfilled, (state, action) => {
        state.historyLoading = false;
        state.history = action.payload;
        state.historyError = null;
      })
      .addCase(fetchCoinHistory.rejected, (state, action) => {
        state.historyLoading = false;
        state.historyError = action.error.message || 'Failed to fetch coin history';
      });
  },
});

/**
 * Helper function to filter and sort coins
 */
function filterAndSortCoins(
  coins: Coin[],
  searchQuery: string,
  sortField: SortField,
  sortOrder: SortOrder
): Coin[] {
  // Filter by search query
  let filtered = coins;
  if (searchQuery.trim()) {
    const query = searchQuery.toLowerCase();
    filtered = coins.filter(
      (coin) =>
        coin.name.toLowerCase().includes(query) ||
        coin.symbol.toLowerCase().includes(query)
    );
  }

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    let aValue: number;
    let bValue: number;

    switch (sortField) {
      case 'current_price':
        aValue = a.current_price;
        bValue = b.current_price;
        break;
      case 'market_cap':
        aValue = a.market_cap;
        bValue = b.market_cap;
        break;
      case 'price_change_percentage_24h':
        aValue = a.price_change_percentage_24h || 0;
        bValue = b.price_change_percentage_24h || 0;
        break;
      case 'market_cap_rank':
        aValue = a.market_cap_rank;
        bValue = b.market_cap_rank;
        break;
      default:
        return 0;
    }

    if (sortOrder === 'asc') {
      return aValue - bValue;
    } else {
      return bValue - aValue;
    }
  });

  return sorted;
}

export const { setSearchQuery, setSort, setCoins, clearDetail } = coinsSlice.actions;
export default coinsSlice.reducer;

