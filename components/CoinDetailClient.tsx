'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { useAppDispatch } from '@/store/hooks';
import { fetchCoinHistory } from '@/features/coins/coinsSlice';
import FavoriteButton from './FavoriteButton';
import PriceChart from './PriceChart';
import type { CoinDetail } from '@/types/coin';

interface CoinDetailClientProps {
  coin: CoinDetail;
  history: Array<{ timestamp: number; price: number }>;
}

/**
 * Client component for coin detail page
 * Displays detailed coin information and price chart
 */
export default function CoinDetailClient({
  coin,
  history: initialHistory,
}: CoinDetailClientProps) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [history, setHistory] = useState(initialHistory);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // Format currency
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    }).format(value);
  };

  // Format number with abbreviations
  const formatNumber = (value: number | null): string => {
    if (value === null || value === undefined) return 'N/A';
    if (value >= 1e12) return `$${(value / 1e12).toFixed(2)}T`;
    if (value >= 1e9) return `$${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `$${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `$${(value / 1e3).toFixed(2)}K`;
    return `$${value.toFixed(2)}`;
  };

  // Format percentage
  const formatPercentage = (value: number | null): string => {
    if (value === null || value === undefined) return 'N/A';
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  // Handle refresh history
  const handleRefreshHistory = async () => {
    setLoadingHistory(true);
    try {
      const result = await dispatch(fetchCoinHistory({ coinId: coin.id, days: 7 }));
      if (fetchCoinHistory.fulfilled.match(result)) {
        setHistory(result.payload);
      }
    } catch (error) {
      console.error('Error refreshing history:', error);
    } finally {
      setLoadingHistory(false);
    }
  };

  // Extract market data
  const marketData = coin.market_data;
  const currentPrice = marketData?.current_price?.usd ?? 0;
  const priceChange24h = marketData?.price_change_percentage_24h ?? 0;
  const marketCap = marketData?.market_cap?.usd ?? 0;
  const high24h = marketData?.high_24h?.usd ?? null;
  const low24h = marketData?.low_24h?.usd ?? null;
  const totalVolume = marketData?.total_volume?.usd ?? 0;
  const circulatingSupply = marketData?.circulating_supply ?? null;
  const marketCapRank = coin.market_cap_rank ?? marketData?.market_cap_rank ?? null;

  // Get image URL (prefer large, fallback to small or thumb)
  const imageUrl = coin.image?.large || coin.image?.small || coin.image?.thumb || null;

  const priceChangeClass = priceChange24h >= 0 ? 'text-green-600' : 'text-red-600';

  return (
    <div className="min-h-screen bg-gray-50">
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Back button */}
        <Link
          href="/"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6 font-medium"
        >
          <svg
            className="h-5 w-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
          Back to List
        </Link>

        {/* Coin header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={coin.name}
                  width={64}
                  height={64}
                  className="rounded-full"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center">
                  <span className="text-gray-400 text-xl font-semibold">
                    {coin.symbol?.charAt(0).toUpperCase() || '?'}
                  </span>
                </div>
              )}
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold text-gray-900">
                    {coin.name}
                  </h1>
                  <FavoriteButton coinId={coin.id} />
                </div>
                <p className="text-gray-500 uppercase text-sm mt-1">
                  {coin.symbol}
                </p>
                {marketCapRank && (
                  <p className="text-gray-600 text-sm mt-1">
                    Rank #{marketCapRank}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Price and change */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div>
              <p className="text-gray-500 text-sm mb-1">Current Price</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(currentPrice)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">24h Change</p>
              <p className={`text-2xl font-bold ${priceChangeClass}`}>
                {formatPercentage(priceChange24h)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Market Cap</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatNumber(marketCap)}
              </p>
            </div>
          </div>

          {/* Market data */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-200">
            <div>
              <p className="text-gray-500 text-sm mb-1">24h High</p>
              <p className="text-lg font-semibold text-gray-900">
                {high24h ? formatCurrency(high24h) : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">24h Low</p>
              <p className="text-lg font-semibold text-gray-900">
                {low24h ? formatCurrency(low24h) : 'N/A'}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Total Volume</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatNumber(totalVolume)}
              </p>
            </div>
            <div>
              <p className="text-gray-500 text-sm mb-1">Circulating Supply</p>
              <p className="text-lg font-semibold text-gray-900">
                {circulatingSupply
                  ? `${(circulatingSupply / 1e6).toFixed(2)}M ${coin.symbol.toUpperCase()}`
                  : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Price chart */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              7-Day Price Trend
            </h2>
            <Button
              onClick={handleRefreshHistory}
              disabled={loadingHistory}
              variant="default"
              size="sm"
            >
              {loadingHistory ? 'Refreshing...' : 'Refresh'}
            </Button>
          </div>
          <PriceChart data={history} loading={loadingHistory} />
        </div>

        {/* Description */}
        {coin.description?.en && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              About {coin.name}
            </h2>
            <div
              className="prose max-w-none text-gray-700"
              dangerouslySetInnerHTML={{
                __html: coin.description.en.substring(0, 1000) + '...',
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
}

