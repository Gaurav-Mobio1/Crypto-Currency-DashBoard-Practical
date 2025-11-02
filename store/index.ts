import { configureStore } from '@reduxjs/toolkit';
import coinsReducer from '@/features/coins/coinsSlice';
import favoritesReducer from '@/features/favorites/favoritesSlice';
import websocketReducer from '@/features/websocket/websocketSlice';

/**
 * Redux store configuration
 * Combines all feature slices for global state management
 */
export const makeStore = () => {
  return configureStore({
    reducer: {
      coins: coinsReducer,
      favorites: favoritesReducer,
      websocket: websocketReducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          // Ignore these action types for WebSocket messages
          ignoredActions: ['websocket/messageReceived'],
        },
      }),
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

