'use client';

import { useState, useMemo, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAppSelector } from '@/store/hooks';
import { useWebSocket } from '@/hooks/useWebSocket';

interface LiveFeedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Modal component for displaying real-time WebSocket data
 * Allows users to subscribe to symbols and view live trade data
 */
export default function LiveFeedModal({ isOpen, onClose }: LiveFeedModalProps) {
  const [selectedSymbol, setSelectedSymbol] = useState('');
  const [symbolInput, setSymbolInput] = useState('');

  // Get Finnhub token from environment variable
  const finnhubToken = process.env.NEXT_PUBLIC_FINNHUB_TOKEN || '';

  // Use WebSocket hook
  const { isConnected, connect, subscribeSymbol: wsSubscribe, unsubscribeSymbol: wsUnsubscribe } =
    useWebSocket(finnhubToken);

  const { subscribedSymbols, tradeData, error } = useAppSelector(
    (state) => state.websocket
  );

  // Auto-connect when modal opens and token is available
  useEffect(() => {
    if (isOpen && finnhubToken && !isConnected) {
      connect();
    }
  }, [isOpen, finnhubToken, isConnected, connect]);

  // Common symbols to choose from
  const commonSymbols = useMemo(
    () => [
      'AAPL',
      'MSFT',
      'GOOGL',
      'AMZN',
      'TSLA',
      'BTC/USD',
      'ETH/USD',
      'SOL/USD',
      'DOGE/USD',
    ],
    []
  );

  // Subscribe to symbol
  const handleSubscribe = () => {
    if (!symbolInput.trim()) return;

    const symbol = symbolInput.trim().toUpperCase();
    wsSubscribe(symbol); // Hook handles Redux dispatch internally
    setSymbolInput('');
    setSelectedSymbol(symbol);
  };

  // Unsubscribe from symbol
  const handleUnsubscribe = (symbol: string) => {
    wsUnsubscribe(symbol); // Hook handles Redux dispatch internally
    if (selectedSymbol === symbol) {
      setSelectedSymbol('');
    }
  };

  // Close modal and cleanup
  const handleClose = () => {
    onClose();
    setSelectedSymbol('');
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            Real-Time Feed
            {selectedSymbol && tradeData[selectedSymbol] && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold text-white bg-red-500 animate-pulse">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                </span>
                LIVE
              </span>
            )}
          </DialogTitle>
          <DialogDescription>
            Subscribe to symbols and view live trade data
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {/* Connection status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className={`h-3 w-3 rounded-full ${
                  isConnected ? 'bg-green-500' : 'bg-red-500'
                }`}
              ></div>
              <span className="text-sm text-gray-600">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            {!isConnected && finnhubToken && (
              <Button
                size="sm"
                variant="default"
                onClick={() => connect()}
              >
                Connect
              </Button>
            )}
          </div>
          
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Symbol input */}
          <div>
            <label className="block text-sm font-medium mb-2">Subscribe to Symbol</label>
            <div className="flex gap-2">
              <Input
                placeholder="e.g., AAPL, BTC/USD"
                value={symbolInput}
                onChange={(e) => setSymbolInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubscribe()}
                className="flex-1"
              />
              <Button
                size="sm"
                variant="default"
                onClick={handleSubscribe}
                disabled={!isConnected || !symbolInput.trim()}
              >
                Subscribe
              </Button>
            </div>

            {/* Quick symbol buttons */}
            <div className="flex flex-wrap gap-2 items-center mt-3">
              <span className="text-sm text-gray-600 mr-2">Quick select:</span>
              {commonSymbols.map((symbol) => {
                const isSubscribed = subscribedSymbols.includes(symbol);
                return (
                  <Badge
                    key={symbol}
                    variant={isSubscribed ? 'default' : 'outline'}
                    className="cursor-pointer"
                    onClick={() => {
                      if (!isSubscribed && isConnected) {
                        setSymbolInput(symbol);
                        wsSubscribe(symbol);
                        setSelectedSymbol(symbol);
                      } else if (isSubscribed) {
                        handleUnsubscribe(symbol);
                      }
                    }}
                  >
                    {symbol}
                    {isSubscribed && (
                      <>
                        {tradeData[symbol] && (
                          <span className="ml-1 relative flex h-1.5 w-1.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
                          </span>
                        )}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleUnsubscribe(symbol);
                          }}
                          className="ml-2 hover:bg-primary/20 rounded-full p-0.5"
                        >
                          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </>
                    )}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Subscribed symbols list */}
          {subscribedSymbols.length > 0 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Subscribed Symbols ({subscribedSymbols.length})
              </label>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {subscribedSymbols.map((symbol) => {
                  const hasLiveData = !!tradeData[symbol];
                  return (
                    <div
                      key={symbol}
                      className={`flex items-center justify-between p-2 rounded-lg transition-colors ${
                        hasLiveData ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{symbol}</span>
                        {hasLiveData && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs font-bold text-green-700 bg-green-100">
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500"></span>
                            </span>
                            LIVE
                          </span>
                        )}
                      </div>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUnsubscribe(symbol)}
                      >
                        Unsubscribe
                      </Button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Live trade data */}
          {selectedSymbol && tradeData[selectedSymbol] && (
            <div className="p-4 bg-blue-50 rounded-lg border-2 border-blue-300 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-semibold text-gray-700">
                  Live Data: {selectedSymbol}
                </h4>
                <div className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-red-500 text-white">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
                  </span>
                  <span className="text-xs font-bold">LIVE</span>
                </div>
              </div>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Price:</span>
                  <span className="font-semibold text-blue-600">
                    ${tradeData[selectedSymbol]?.price.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Volume:</span>
                  <span className="font-medium">
                    {tradeData[selectedSymbol]?.volume.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Time:</span>
                  <span className="text-gray-500">
                    {tradeData[selectedSymbol]?.timestamp
                      ? new Date(tradeData[selectedSymbol].timestamp).toLocaleTimeString()
                      : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* No token warning */}
          {!finnhubToken && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ Finnhub token not configured. Add{' '}
                <code className="bg-yellow-100 px-1 rounded">
                  NEXT_PUBLIC_FINNHUB_TOKEN
                </code>{' '}
                to your environment variables.
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
