import { notFound } from 'next/navigation';
import CoinDetailClient from '@/components/CoinDetailClient';
import { COINGECKO_API_BASE } from '@/lib/config';
import { CoinDetail } from '@/types/coin';

/**
 * Fetch coin detail data from CoinGecko API
 */
async function getCoinDetail(coinId: string): Promise<CoinDetail | null> {
  try {
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${coinId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
      {
        next: { revalidate: 60 }, // Revalidate every 60 seconds
      }
    );

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Failed to fetch coin details');
    }

    const data: CoinDetail = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching coin detail:', error);
    return null;
  }
}

/**
 * Fetch 7-day price history for chart
 */
async function getCoinHistory(coinId: string) {
  try {
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/${coinId}/market_chart?vs_currency=usd&days=7`,
      {
        next: { revalidate: 300 }, // Revalidate every 5 minutes
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch coin history');
    }

    const data = await response.json();
    const prices: Array<[number, number]> = data.prices || [];
    return prices.map(([timestamp, price]) => ({ timestamp, price }));
  } catch (error) {
    console.error('Error fetching coin history:', error);
    return [];
  }
}

interface CoinDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

/**
 * Coin detail page with SSR
 * Fetches coin information and price history on the server
 * The loading.tsx file will automatically show while data is being fetched
 */
export default async function CoinDetailPage({ params }: CoinDetailPageProps) {
  const { id } = await params;
  const coin = await getCoinDetail(id);
  const history = await getCoinHistory(id);

  if (!coin) {
    notFound();
  }

  return <CoinDetailClient coin={coin} history={history} />;
}

