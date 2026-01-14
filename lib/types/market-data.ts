// Market Price Types
export interface TokenPrice {
  tokenAddress: string;
  symbol: string;
  name: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  marketCap: number;
  timestamp: number;
}

export interface PriceUpdate {
  tokenAddress: string;
  price: number;
  timestamp: number;
}

// Funding Rate Types
export interface FundingRate {
  tokenAddress: string;
  symbol: string;
  fundingRate: number;
  fundingInterval: number;
  nextFundingTime: number;
  openInterest: number;
  timestamp: number;
}

// Liquidity Types
export interface LiquidityPool {
  poolAddress: string;
  tokenA: string;
  tokenB: string;
  symbolA: string;
  symbolB: string;
  liquidityUSD: number;
  volume24h: number;
  fee: number;
  timestamp: number;
}

export interface LiquidityDepth {
  tokenAddress: string;
  symbol: string;
  bids: OrderbookLevel[];
  asks: OrderbookLevel[];
  timestamp: number;
}

export interface OrderbookLevel {
  price: number;
  amount: number;
  total: number;
}

// Sentiment Types
export interface MarketSentiment {
  tokenAddress: string;
  symbol: string;
  sentimentScore: number; // -1 to 1
  bullishPercent: number;
  bearishPercent: number;
  socialVolume: number;
  trendingRank?: number;
  timestamp: number;
}

// Position Analytics Types
export interface UserPosition {
  tokenAddress: string;
  symbol: string;
  entryPrice: number;
  currentPrice: number;
  amount: number;
  side: 'long' | 'short';
  leverage: number;
  liquidationPrice: number;
  unrealizedPnl: number;
  unrealizedPnlPercent: number;
  timestamp: number;
}

export interface PositionMetrics {
  totalValue: number;
  totalPnl: number;
  totalPnlPercent: number;
  exposure: {
    long: number;
    short: number;
  };
  riskScore: number;
  marginUsage: number;
}

// Trending/Memecoin Types
export interface TrendingToken {
  tokenAddress: string;
  symbol: string;
  name: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  volumeChange24h: number;
  marketCap: number;
  holders: number;
  launchDate?: number;
  riskScore?: number;
  trendingRank: number;
  timestamp: number;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
}

export interface PaginatedResponse<T> extends ApiResponse<T> {
  page: number;
  pageSize: number;
  total: number;
}

// WebSocket Message Types
export interface WSMessage {
  type: 'price' | 'funding' | 'liquidity' | 'sentiment';
  data: PriceUpdate | FundingRate | LiquidityPool | MarketSentiment;
}

// Rate Limiting Types
export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitInfo {
  limit: number;
  remaining: number;
  reset: number;
}
