/**
 * Type definitions for cryptocurrency data from CoinGecko API
 */

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation: number | null;
  total_volume: number;
  high_24h: number | null;
  low_24h: number | null;
  price_change_24h: number | null;
  price_change_percentage_24h: number | null;
  market_cap_change_24h: number | null;
  market_cap_change_percentage_24h: number | null;
  circulating_supply: number | null;
  total_supply: number | null;
  max_supply: number | null;
  ath: number | null;
  ath_change_percentage: number | null;
  ath_date: string | null;
  atl: number | null;
  atl_change_percentage: number | null;
  atl_date: string | null;
  roi: {
    times: number;
    currency: string;
    percentage: number;
  } | null;
  last_updated: string;
}

// Market data structure from CoinGecko API detail endpoint
export interface MarketData {
  current_price: {
    [key: string]: number;
    usd: number;
  };
  total_value_locked: number | null;
  mcap_to_tvl_ratio: number | null;
  fdv_to_tvl_ratio: number | null;
  roi: {
    times: number;
    currency: string;
    percentage: number;
  } | null;
  ath: {
    [key: string]: number;
    usd: number;
  };
  ath_change_percentage: {
    [key: string]: number;
    usd: number;
  };
  ath_date: {
    [key: string]: string;
    usd: string;
  };
  atl: {
    [key: string]: number;
    usd: number;
  };
  atl_change_percentage: {
    [key: string]: number;
    usd: number;
  };
  atl_date: {
    [key: string]: string;
    usd: string;
  };
  market_cap: {
    [key: string]: number;
    usd: number;
  };
  market_cap_rank: number;
  fully_diluted_valuation: {
    [key: string]: number;
    usd: number;
  };
  market_cap_fdv_ratio: number;
  total_volume: {
    [key: string]: number;
    usd: number;
  };
  high_24h: {
    [key: string]: number;
    usd: number;
  };
  low_24h: {
    [key: string]: number;
    usd: number;
  };
  price_change_24h: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d: number;
  price_change_percentage_14d: number;
  price_change_percentage_30d: number;
  price_change_percentage_60d: number;
  price_change_percentage_200d: number;
  price_change_percentage_1y: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  price_change_24h_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_1h_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_24h_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_7d_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_14d_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_30d_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_60d_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_200d_in_currency: {
    [key: string]: number;
    usd: number;
  };
  price_change_percentage_1y_in_currency: {
    [key: string]: number;
    usd: number;
  };
  market_cap_change_24h_in_currency: {
    [key: string]: number;
    usd: number;
  };
  market_cap_change_percentage_24h_in_currency: {
    [key: string]: number;
    usd: number;
  };
  total_supply: number | null;
  max_supply: number | null;
  max_supply_infinite: boolean;
  circulating_supply: number | null;
  last_updated: string;
}

export interface CoinImage {
  thumb: string;
  small: string;
  large: string;
}

export interface CoinLinks {
  homepage: string[];
  whitepaper: string;
  blockchain_site: string[];
  official_forum_url: string[];
  chat_url: string[];
  announcement_url: string[];
  snapshot_url: string | null;
  twitter_screen_name: string;
  facebook_username: string;
  bitcointalk_thread_identifier: number | null;
  telegram_channel_identifier: string;
  subreddit_url: string;
  repos_url: {
    github: string[];
    bitbucket: string[];
  };
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  web_slug: string;
  asset_platform_id: string | null;
  platforms: {
    [key: string]: string;
  };
  detail_platforms: {
    [key: string]: {
      decimal_place: number | null;
      contract_address: string;
    };
  };
  block_time_in_minutes: number;
  hashing_algorithm: string | null;
  categories: string[];
  preview_listing: boolean;
  public_notice: string | null;
  additional_notices: string[];
  description: {
    en: string;
    [key: string]: string;
  };
  links: CoinLinks;
  image: CoinImage;
  country_origin: string;
  genesis_date: string | null;
  sentiment_votes_up_percentage: number;
  sentiment_votes_down_percentage: number;
  watchlist_portfolio_users: number;
  market_cap_rank: number;
  market_data: MarketData;
  status_updates: unknown[];
  last_updated: string;
}

export interface HistoricalPrice {
  timestamp: number;
  price: number;
}

export type SortField = 'current_price' | 'market_cap' | 'price_change_percentage_24h' | 'market_cap_rank';
export type SortOrder = 'asc' | 'desc';

