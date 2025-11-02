# Crypto Dashboard

A production-ready cryptocurrency dashboard web application built with Next.js, TypeScript, Redux Toolkit, CoinGecko REST API, and Finnhub WebSocket API.

## Features

- 📊 **Real-time Crypto Market Data**: View top 50 cryptocurrencies with live prices and market data
- 🔍 **Search & Filter**: Search coins by name or symbol with real-time filtering
- 📈 **Sorting**: Sort coins by price, market cap, 24h change, or rank
- ⭐ **Favorites**: Add coins to favorites with localStorage persistence
- 📉 **Price Charts**: Interactive 7-day price trend charts using Recharts
- 🔴 **Live Feed**: Real-time WebSocket updates for stocks and crypto via Finnhub
- 🎨 **Modern UI**: Beautiful, accessible components built with shadcn/ui and TailwindCSS
- ✨ **Animations**: Smooth transitions and interactions with Framer Motion
- ⚡ **Server-Side Rendering**: Fast initial page loads with SSR using Next.js App Router
- 📱 **Responsive Design**: Fully responsive layout that works on all devices

## Tech Stack

- **Framework**: Next.js 16 (App Router with React 19)
- **Language**: TypeScript
- **State Management**: Redux Toolkit with React Redux
- **UI Components**: shadcn/ui (Radix UI primitives)
- **Charts**: Recharts
- **Animations**: Framer Motion
- **Styling**: TailwindCSS v4
- **APIs**:
  - CoinGecko REST API (cryptocurrency data)
  - Finnhub WebSocket API (real-time updates)

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or yarn/pnpm)
- Basic knowledge of React and TypeScript

### Installation

1. Clone the repository or navigate to the project directory

2. Install dependencies:

```bash
npm install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory (you can copy `.env.example` as a template):

```bash
# CoinGecko API Base URL (optional - defaults to https://api.coingecko.com/api/v3)
# Use this if you want to use a different CoinGecko API endpoint or proxy
NEXT_PUBLIC_COINGECKO_API_BASE=https://api.coingecko.com/api/v3

# Finnhub WebSocket API Token (optional - only needed for live feed feature)
# Get your free token from https://finnhub.io/
NEXT_PUBLIC_FINNHUB_TOKEN=your_finnhub_token_here
```

4. Run the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
├── app/
│   ├── coin/[id]/
│   │   ├── page.tsx          # Coin detail page with SSR
│   │   ├── loading.tsx       # Loading state for coin details
│   │   └── not-found.tsx     # 404 page for invalid coin IDs
│   ├── layout.tsx             # Root layout with Redux Provider
│   ├── page.tsx               # Home page with coin list (SSR)
│   └── globals.css            # Global styles
├── components/
│   ├── CoinTable.tsx          # Main coin list table
│   ├── CoinListClient.tsx     # Client component for coin list
│   ├── CoinDetailClient.tsx   # Client component for coin detail
│   ├── SearchBar.tsx          # Search input component
│   ├── SortDropdown.tsx       # Sorting controls
│   ├── FavoriteButton.tsx     # Star toggle for favorites
│   ├── LiveFeedModal.tsx      # WebSocket real-time feed modal
│   ├── PriceChart.tsx         # Price chart component
│   ├── providers/
│   │   └── ReduxProvider.tsx  # Redux store provider
│   └── ui/                    # shadcn/ui components
│       ├── badge.tsx          # Badge component
│       ├── button.tsx         # Button component
│       ├── dialog.tsx         # Dialog/Modal component
│       ├── input.tsx          # Input component
│       ├── pagination.tsx     # Pagination component
│       ├── select.tsx         # Select dropdown component
│       └── table.tsx          # Table component
├── features/
│   ├── coins/
│   │   └── coinsSlice.ts     # Coin data and API calls
│   ├── favorites/
│   │   └── favoritesSlice.ts  # Favorites management
│   └── websocket/
│       └── websocketSlice.ts  # WebSocket state management
├── hooks/
│   └── useWebSocket.ts        # WebSocket hook for Finnhub
├── lib/
│   ├── config.ts              # App configuration
│   └── utils.ts               # Utility functions (cn helper)
├── store/
│   ├── index.ts               # Redux store configuration
│   └── hooks.ts               # Typed Redux hooks
├── types/
│   └── coin.ts                # TypeScript type definitions
├── components.json            # shadcn/ui configuration
├── package.json               # Dependencies and scripts
└── tsconfig.json              # TypeScript configuration
```

## Features Explained

### Coin List Page (/)

- Fetches top 50 coins via CoinGecko API on the server (SSR)
- Displays coins in a responsive table with:
  - Name, Symbol, Current Price, 24h Change, Market Cap, Rank
- Search filter (case-insensitive, by name or symbol)
- Sorting (by price, market cap, 24h change, or rank)
- Favorite system with star icon (persisted in localStorage)
- Redux store hydration with SSR data on load

### Coin Detail Page (/coin/[id])

- Dynamic route fetching detailed coin information
- Displays:
  - Description, rank, current price, 24h change
  - Market data (high/low, volume, supply)
  - 7-day price trend chart using Recharts
- Loading and error states
- Back navigation to home

### Real-Time Feed (Finnhub WebSocket)

- Reusable WebSocket hook for live updates
- Subscribe to symbols (AAPL, BTC/USD, etc.)
- Modal/popup displaying live trade data
- Proper connection, subscription, and cleanup handling
- Updates Redux state in real-time

## Redux State Structure

- **coinsSlice**: Manages coin list, search, sort params, and async thunks for fetching coins & details
- **favoritesSlice**: Stores favorite coin IDs with localStorage persistence
- **websocketSlice**: Manages connection state, subscribed symbols, and incoming data

## API Configuration

### CoinGecko API

The app uses the public CoinGecko API which doesn't require authentication. Rate limits apply:
- Free tier: 10-50 calls/minute

The API base URL can be configured via the `NEXT_PUBLIC_COINGECKO_API_BASE` environment variable (defaults to `https://api.coingecko.com/api/v3`).

### Finnhub API

1. Sign up for a free account at [finnhub.io](https://finnhub.io/)
2. Get your API token from the dashboard
3. Add it to `.env.local` as `NEXT_PUBLIC_FINNHUB_TOKEN`

The live feed feature will work without a token, but WebSocket connections won't be established.

## UI Components

This project uses [shadcn/ui](https://ui.shadcn.com/), a collection of re-usable components built with Radix UI and TailwindCSS. All components are:

- **Accessible**: Built on Radix UI primitives
- **Customizable**: Fully customizable with TailwindCSS
- **Type-safe**: TypeScript support out of the box
- **Copy-paste**: Components live in your project, not in node_modules

Components include: Button, Input, Dialog, Select, Table, Badge, Pagination

## Key Dependencies

- **next** (16.0.1): React framework with App Router
- **react** (19.2.0) & **react-dom** (19.2.0): Latest React with concurrent features
- **@reduxjs/toolkit** (2.9.2): State management
- **react-redux** (9.2.0): React bindings for Redux
- **recharts** (3.3.0): Chart library for price trends
- **tailwindcss** (^4): Latest TailwindCSS for styling
- **@radix-ui/react-dialog**, **@radix-ui/react-select**: Accessible UI primitives
- **framer-motion** (12.23.24): Animation library
- **lucide-react** (0.552.0): Modern icon library
- **class-variance-authority**: Component variants helper
- **clsx** & **tailwind-merge**: Class name utilities

## Performance Optimizations

- Server-Side Rendering (SSR) for initial data load
- React.memo for expensive components
- useMemo and useCallback for optimized re-renders
- Redux state management for efficient updates
- Image optimization with Next.js Image component
- Responsive design with TailwindCSS
- Framer Motion for optimized animations
- Code splitting with Next.js App Router

## Building for Production

```bash
npm run build
npm start
```

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
