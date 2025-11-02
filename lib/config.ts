/**
 * API configuration
 * Reads from environment variables with fallback to default values
 */

export const COINGECKO_API_BASE =
  process.env.NEXT_PUBLIC_COINGECKO_API_BASE ||
  process.env.COINGECKO_API_BASE ||
  'https://api.coingecko.com/api/v3';

