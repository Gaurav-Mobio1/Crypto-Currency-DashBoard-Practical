import { useEffect, useRef, useCallback } from 'react';
import { useAppDispatch, useAppSelector, useAppStore } from '@/store/hooks';
import {
  setConnectionStatus,
  subscribeSymbol as subscribeSymbolAction,
  unsubscribeSymbol as unsubscribeSymbolAction,
  updateTradeData,
  setError,
} from '@/features/websocket/websocketSlice';

/**
 * Reusable WebSocket hook for Finnhub real-time data
 * Manages connection, subscriptions, and data updates
 * 
 * @param token - Finnhub API token (get from environment variable)
 */
export const useWebSocket = (token?: string) => {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const maxReconnectAttempts = 5;
  const reconnectDelay = 3000;

  const { isConnected, subscribedSymbols } = useAppSelector(
    (state) => state.websocket
  );

  /**
   * Connect to WebSocket
   */
  const connect = useCallback(() => {
    // Don't connect if already connected or no token
    if (wsRef.current?.readyState === WebSocket.OPEN || !token) {
      return;
    }

    // Don't connect if already connecting
    if (wsRef.current?.readyState === WebSocket.CONNECTING) {
      return;
    }

    // Clean up any existing connection that's closing or closed
    if (
      wsRef.current &&
      (wsRef.current.readyState === WebSocket.CLOSING ||
        wsRef.current.readyState === WebSocket.CLOSED)
    ) {
      // Remove handlers to prevent error events
      wsRef.current.onopen = null;
      wsRef.current.onmessage = null;
      wsRef.current.onerror = null;
      wsRef.current.onclose = null;
      wsRef.current = null;
    }

    try {
      const wsUrl = `wss://ws.finnhub.io?token=${token}`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('WebSocket connected');
        dispatch(setConnectionStatus(true));
        reconnectAttemptsRef.current = 0;
        
        // Re-subscribe to all previously subscribed symbols
        // Get current subscribed symbols from Redux store to avoid stale closure
        setTimeout(() => {
          const currentState = store.getState();
          const symbols = currentState.websocket.subscribedSymbols || [];
          symbols.forEach((symbol: string) => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'subscribe', symbol }));
            }
          });
        }, 100);
      };

      ws.onmessage = (event) => {
        // Only handle messages for the current active connection
        if (wsRef.current !== ws) {
          return;
        }

        try {
          const data = JSON.parse(event.data);
          console.log('WebSocket message received:', data);
          
          // Handle different message types from Finnhub
          if (data.type === 'trade') {
            // Trade data format: { type: 'trade', data: [{ s: 'SYMBOL', p: price, v: volume, t: timestamp }] }
            if (Array.isArray(data.data)) {
              data.data.forEach((trade: any) => {
                const symbol = trade.s;
                if (symbol && typeof trade.p === 'number') {
                  const tradeData = {
                    symbol,
                    price: trade.p,
                    volume: trade.v || 0,
                    timestamp: trade.t || Date.now(),
                  };
                  dispatch(updateTradeData({ symbol, data: tradeData }));
                }
              });
            }
          } else if (data.type === 'ping') {
            // Respond to ping with pong
            if (wsRef.current === ws && ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ type: 'pong' }));
            }
          } else if (data.type === 'error') {
            console.error('WebSocket error message:', data);
            dispatch(setError(data.msg || 'WebSocket error occurred'));
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
          dispatch(setError('Failed to parse WebSocket message'));
        }
      };

      ws.onerror = (event) => {
        // WebSocket onerror receives a generic Event, not ErrorEvent
        // Error details are available in onclose event
        // Only log/update error if WebSocket is still active (not during cleanup)
        if (wsRef.current === ws) {
          console.error('WebSocket error occurred');
          dispatch(setError('WebSocket connection error'));
          // Don't set connection status to false here - let onclose handle it
          // This prevents double state updates
        }
      };

      ws.onclose = (event) => {
        // Only handle close events for the current active connection
        if (wsRef.current !== ws) {
          return;
        }

        const wasConnected = wsRef.current?.readyState === WebSocket.OPEN;
        console.log('WebSocket disconnected', {
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean,
        });
        
        dispatch(setConnectionStatus(false));
        
        // Provide more specific error messages based on close code
        if (!event.wasClean && wasConnected) {
          // Connection was unexpectedly closed
          if (event.code === 1006) {
            dispatch(setError('WebSocket connection lost. Attempting to reconnect...'));
          } else if (event.code === 1000) {
            // Normal closure - no error needed
            dispatch(setError(null));
          } else {
            dispatch(setError(`WebSocket closed unexpectedly (code: ${event.code})`));
          }
        }
        
        // Attempt to reconnect if not manually closed and wasn't a normal closure
        if (event.code !== 1000 && reconnectAttemptsRef.current < maxReconnectAttempts) {
          reconnectAttemptsRef.current += 1;
          reconnectTimeoutRef.current = setTimeout(() => {
            console.log(`Reconnecting... Attempt ${reconnectAttemptsRef.current}`);
            connect();
          }, reconnectDelay);
        } else if (event.code !== 1000) {
          dispatch(setError('Max reconnection attempts reached'));
        }
      };

      wsRef.current = ws;
    } catch (error) {
      console.error('Failed to create WebSocket:', error);
      dispatch(setError('Failed to establish WebSocket connection'));
      dispatch(setConnectionStatus(false));
    }
  }, [token, dispatch, store]);

  /**
   * Disconnect from WebSocket
   */
  const disconnect = useCallback(() => {
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }
    
    if (wsRef.current) {
      // Remove event handlers first to prevent error events during cleanup
      wsRef.current.onopen = null;
      wsRef.current.onmessage = null;
      wsRef.current.onerror = null;
      wsRef.current.onclose = null;
      
      // Only close if not already closed or closing
      if (
        wsRef.current.readyState !== WebSocket.CLOSED &&
        wsRef.current.readyState !== WebSocket.CLOSING
      ) {
        try {
          wsRef.current.close(1000, 'Normal closure'); // Normal closure code
        } catch (error) {
          // Silently handle errors during cleanup (connection may already be closing)
          console.debug('Error during WebSocket cleanup:', error);
        }
      }
      
      wsRef.current = null;
    }
    
    dispatch(setConnectionStatus(false));
    reconnectAttemptsRef.current = maxReconnectAttempts; // Prevent auto-reconnect
  }, [dispatch]);

  /**
   * Subscribe to a symbol for real-time updates
   */
  const subscribeSymbol = useCallback(
    (symbol: string) => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        // If not connected, add to subscription list and connect
        dispatch(subscribeSymbolAction(symbol));
        connect();
        return;
      }

      // Send subscription message
      try {
        wsRef.current.send(JSON.stringify({ type: 'subscribe', symbol }));
        dispatch(subscribeSymbolAction(symbol));
      } catch (error) {
        console.error('Failed to subscribe to symbol:', error);
        dispatch(setError('Failed to subscribe to symbol'));
      }
    },
    [dispatch, connect]
  );

  /**
   * Unsubscribe from a symbol
   */
  const unsubscribeSymbol = useCallback(
    (symbol: string) => {
      if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
        // If not connected, just remove from subscription list
        dispatch(unsubscribeSymbolAction(symbol));
        return;
      }

      // Send unsubscription message
      try {
        wsRef.current.send(JSON.stringify({ type: 'unsubscribe', symbol }));
        dispatch(unsubscribeSymbolAction(symbol));
      } catch (error) {
        console.error('Failed to unsubscribe from symbol:', error);
        dispatch(setError('Failed to unsubscribe from symbol'));
      }
    },
    [dispatch]
  );

  // Auto-connect when token is available
  useEffect(() => {
    if (token && !isConnected) {
      // Check if WebSocket is not in connecting/connected state before connecting
      const shouldConnect = 
        !wsRef.current ||
        wsRef.current.readyState === WebSocket.CLOSED ||
        wsRef.current.readyState === WebSocket.CLOSING;
      
      if (shouldConnect) {
        connect();
      }
    }
  }, [token, connect, isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    isConnected,
    connect,
    disconnect,
    subscribeSymbol,
    unsubscribeSymbol,
  };
};

