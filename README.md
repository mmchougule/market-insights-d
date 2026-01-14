# Market Insights Dashboard

A real-time cryptocurrency market analytics dashboard built with Next.js 14, featuring live price updates, funding rates, liquidity analysis, and position tracking.

## Features

### 🚀 Core Features

- **Real-Time Price Updates**: WebSocket-powered live price feeds with <1s latency
- **Market Analytics**: Funding rates, liquidity depth, and sentiment analysis
- **Position Tracking**: Real-time PnL calculation and risk metrics
- **Memecoin Radar**: Trending tokens with volume spikes and new launches
- **Responsive Design**: Fully responsive across mobile, tablet, and desktop

### 📊 Dashboard Components

1. **Price Chart**: Interactive charts with TradingView Lightweight Charts
2. **Funding Rates Widget**: Color-coded funding rates with countdown timers
3. **Liquidity Heatmap**: Visual representation of pool liquidity and volume
4. **Position Analytics**: Portfolio metrics with liquidation distance alerts
5. **Memecoin Radar**: Trending tokens with risk scoring and sentiment

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **State Management**: React Query (@tanstack/react-query)
- **Charts**: Recharts, Lightweight Charts
- **Real-time**: WebSockets (ws)
- **Caching**: Redis
- **Testing**: Jest, React Testing Library
- **Icons**: Lucide React

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Redis (optional, for caching)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd market-insights-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and configure the following:

```env
# Redis Configuration (optional)
REDIS_URL=redis://localhost:6379

# External API Keys (optional, mocks used by default)
ASTER_API_KEY=your_aster_api_key_here
PANCAKESWAP_API_KEY=your_pancakeswap_api_key_here
COINGECKO_API_KEY=your_coingecko_api_key_here

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=100

# WebSocket Configuration
WS_PORT=3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Tests

```bash
# Run all tests
npm test

# Run tests with coverage
npm test -- --coverage

# Run tests in watch mode
npm run test:watch
```

### Building for Production

```bash
npm run build
npm start
```

## Project Structure

```
market-insights-dashboard/
├── app/                          # Next.js app directory
│   ├── api/                      # API routes
│   │   └── market-data/          # Market data endpoints
│   │       ├── prices/           # Price data API
│   │       ├── funding-rates/    # Funding rates API
│   │       ├── liquidity/        # Liquidity data API
│   │       └── sentiment/        # Sentiment analysis API
│   ├── trading/                  # Trading dashboard page
│   ├── layout.tsx                # Root layout with providers
│   └── page.tsx                  # Landing page
├── components/                   # React components
│   └── trading/                  # Trading-related components
│       ├── charts/               # Chart components
│       ├── widgets/              # Dashboard widgets
│       └── MarketInsightsDashboard.tsx
├── lib/                          # Shared libraries
│   ├── cache/                    # Redis caching utilities
│   ├── hooks/                    # Custom React hooks
│   ├── middleware/               # API middleware (rate limiting)
│   ├── mocks/                    # Mock API services
│   ├── providers/                # React context providers
│   ├── services/                 # Business logic services
│   └── types/                    # TypeScript type definitions
├── __tests__/                    # Test files
└── public/                       # Static assets
```

## API Documentation

### Endpoints

#### GET /api/market-data/prices
Fetch token prices with optional filtering.

**Query Parameters:**
- `tokens` (optional): Comma-separated list of token addresses

**Rate Limit:** 100 requests/minute

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "tokenAddress": "0x...",
      "symbol": "BTC",
      "name": "Bitcoin",
      "price": 45000,
      "priceChange24h": 2.5,
      "volume24h": 1000000000,
      "marketCap": 850000000000,
      "timestamp": 1234567890
    }
  ],
  "timestamp": 1234567890
}
```

#### GET /api/market-data/funding-rates
Fetch funding rates for perpetual futures.

**Rate Limit:** 60 requests/minute

#### GET /api/market-data/liquidity
Fetch liquidity pool data.

**Rate Limit:** 60 requests/minute

#### GET /api/market-data/sentiment
Fetch market sentiment analysis.

**Rate Limit:** 30 requests/minute

## Deployment

### Vercel Deployment (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy to Vercel:
```bash
vercel
```

3. Set environment variables in Vercel dashboard:
   - Go to your project settings
   - Navigate to "Environment Variables"
   - Add all variables from `.env.example`

4. Redeploy:
```bash
vercel --prod
```

### Alternative Deployment Options

#### Docker

Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

Build and run:
```bash
docker build -t market-insights-dashboard .
docker run -p 3000:3000 market-insights-dashboard
```

#### Manual Deployment

1. Build the project:
```bash
npm run build
```

2. Start the production server:
```bash
npm start
```

## Performance Optimization

- **Caching**: Redis caching reduces API load and improves response times
- **React Query**: Intelligent background refetching and cache management
- **WebSocket**: Real-time updates without polling
- **Code Splitting**: Automatic code splitting via Next.js
- **Image Optimization**: Next.js Image component for optimized assets

## Configuration

### Rate Limiting

Adjust rate limits in `/lib/middleware/rateLimit.ts` or via environment variables:

```typescript
const RATE_LIMIT_CONFIG = {
  windowMs: 60000,      // 1 minute
  maxRequests: 100,     // Max requests per window
};
```

### Cache TTL

Configure cache expiration times in API routes:

```typescript
const CACHE_TTL = 30; // 30 seconds
```

### WebSocket Reconnection

Adjust reconnection settings in `MarketDataService`:

```typescript
private maxReconnectAttempts = 5;
private reconnectDelay = 1000; // Base delay in ms
```

## Troubleshooting

### Redis Connection Issues

If Redis is unavailable, the app will continue to work without caching:
```
console.log('Redis Client Error:', err);
```

### WebSocket Connection Failed

Check WebSocket URL configuration:
```env
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

### API Rate Limiting

If you hit rate limits, adjust the configuration or implement API key rotation.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Testing

The project includes comprehensive test coverage:

- Unit tests for services and utilities
- Component tests for React components
- Mock implementations for external APIs

Run tests before submitting PRs:
```bash
npm test -- --coverage
```

Aim for >90% code coverage on new features.

## License

This project is licensed under the MIT License.

## Support

For issues and questions:
- Create an issue on GitHub
- Check existing documentation
- Review the troubleshooting guide

## Acknowledgments

- Next.js team for the amazing framework
- TanStack Query for state management
- Vercel for deployment platform
- Community contributors
