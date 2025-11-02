import { createSlice, PayloadAction } from '@reduxjs/toolkit';

/**
 * WebSocket slice to manage real-time data connections
 * Handles connection state, subscribed symbols, and incoming messages
 */

export interface TradeData {
  symbol: string;
  price: number;
  volume: number;
  timestamp: number;
}

interface WebSocketState {
  isConnected: boolean;
  subscribedSymbols: string[];
  tradeData: Record<string, TradeData | null>;
  error: string | null;
  lastUpdate: number | null;
}

const initialState: WebSocketState = {
  isConnected: false,
  subscribedSymbols: [],
  tradeData: {},
  error: null,
  lastUpdate: null,
};

const websocketSlice = createSlice({
  name: 'websocket',
  initialState,
  reducers: {
    /**
     * Set connection status
     */
    setConnectionStatus: (state, action: PayloadAction<boolean>) => {
      state.isConnected = action.payload;
      if (!action.payload) {
        // Clear trade data when disconnected
        state.tradeData = {};
        state.subscribedSymbols = [];
        state.error = null;
      }
    },
    /**
     * Add a symbol to subscribed list
     */
    subscribeSymbol: (state, action: PayloadAction<string>) => {
      const symbol = action.payload;
      if (!state.subscribedSymbols.includes(symbol)) {
        state.subscribedSymbols.push(symbol);
      }
    },
    /**
     * Remove a symbol from subscribed list
     */
    unsubscribeSymbol: (state, action: PayloadAction<string>) => {
      const symbol = action.payload;
      state.subscribedSymbols = state.subscribedSymbols.filter(
        (s) => s !== symbol
      );
      // Clear trade data for unsubscribed symbol
      delete state.tradeData[symbol];
    },
    /**
     * Update trade data for a symbol
     */
    updateTradeData: (
      state,
      action: PayloadAction<{ symbol: string; data: TradeData }>
    ) => {
      state.tradeData[action.payload.symbol] = action.payload.data;
      state.lastUpdate = Date.now();
      state.error = null;
    },
    /**
     * Set error message
     */
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    /**
     * Clear all subscriptions
     */
    clearSubscriptions: (state) => {
      state.subscribedSymbols = [];
      state.tradeData = {};
    },
  },
});

export const {
  setConnectionStatus,
  subscribeSymbol,
  unsubscribeSymbol,
  updateTradeData,
  setError,
  clearSubscriptions,
} = websocketSlice.actions;

export default websocketSlice.reducer;

