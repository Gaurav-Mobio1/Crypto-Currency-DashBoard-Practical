import { Suspense } from 'react';
import CoinListClient from '@/components/CoinListClient';
import { COINGECKO_API_BASE } from '@/lib/config';
import { Coin } from '@/types/coin';


/**
 * Main page component with SSR
 * Fetches top 50 coins on the server side and passes to client component
 */
async function getInitialCoins(): Promise<Coin[]> {
  try {
    const response = await fetch(
      `${COINGECKO_API_BASE}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=50&page=1&sparkline=false`,
      {
        // Add cache control
        next: { revalidate: 60 }, // Revalidate every 60 seconds
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch coins');
    }

    const data: Coin[] = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching coins:', error);
    return [];
  }
}

/**
 * Home page with Server-Side Rendering
 * Fetches initial coin data on the server
 */
export default async function Home() {
  // Fetch coins on the server
  const initialCoins = await getInitialCoins();

  return (
    <div className="bg-gray-50">
      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Crypto Dashboard
          </h1>
          <p className="text-gray-600">
            Real-time cryptocurrency market data and prices
          </p>
        </div>

        <Suspense fallback={<div>Loading...</div>}>
          <CoinListClient initialCoins={initialCoins} />
        </Suspense>
      </main>
    </div>
  );
}
