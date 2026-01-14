import {
  TokenPrice,
  FundingRate,
  LiquidityPool,
  MarketSentiment,
} from '@/lib/types/market-data';

// Mock Aster API for prices
export async function fetchPricesFromAster(
  tokenAddresses?: string[]
): Promise<TokenPrice[]> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 100));

  const mockTokens = [
    {
      tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
      symbol: 'BTC',
      name: 'Bitcoin',
      price: 45000 + Math.random() * 1000,
      priceChange24h: (Math.random() - 0.5) * 10,
      volume24h: 1000000000 + Math.random() * 100000000,
      marketCap: 850000000000,
      timestamp: Date.now(),
    },
    {
      tokenAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
      symbol: 'ETH',
      name: 'Ethereum',
      price: 2500 + Math.random() * 100,
      priceChange24h: (Math.random() - 0.5) * 8,
      volume24h: 500000000 + Math.random() * 50000000,
      marketCap: 300000000000,
      timestamp: Date.now(),
    },
    {
      tokenAddress: '0x9876543210fedcba9876543210fedcba98765432',
      symbol: 'SOL',
      name: 'Solana',
      price: 100 + Math.random() * 10,
      priceChange24h: (Math.random() - 0.5) * 15,
      volume24h: 200000000 + Math.random() * 20000000,
      marketCap: 40000000000,
      timestamp: Date.now(),
    },
  ];

  if (tokenAddresses && tokenAddresses.length > 0) {
    return mockTokens.filter((t) => tokenAddresses.includes(t.tokenAddress));
  }

  return mockTokens;
}

// Mock PancakeSwap API for funding rates
export async function fetchFundingRatesFromPancakeSwap(): Promise<
  FundingRate[]
> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  const now = Date.now();
  const fundingInterval = 28800000; // 8 hours

  return [
    {
      tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
      symbol: 'BTC',
      fundingRate: 0.0001 + Math.random() * 0.0001,
      fundingInterval: 28800,
      nextFundingTime: now + fundingInterval - (now % fundingInterval),
      openInterest: 50000000 + Math.random() * 10000000,
      timestamp: now,
    },
    {
      tokenAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
      symbol: 'ETH',
      fundingRate: 0.00008 + Math.random() * 0.00012,
      fundingInterval: 28800,
      nextFundingTime: now + fundingInterval - (now % fundingInterval),
      openInterest: 30000000 + Math.random() * 5000000,
      timestamp: now,
    },
    {
      tokenAddress: '0x9876543210fedcba9876543210fedcba98765432',
      symbol: 'SOL',
      fundingRate: -0.00005 + Math.random() * 0.0001,
      fundingInterval: 28800,
      nextFundingTime: now + fundingInterval - (now % fundingInterval),
      openInterest: 10000000 + Math.random() * 2000000,
      timestamp: now,
    },
  ];
}

// Mock liquidity data
export async function fetchLiquidityFromDEX(): Promise<LiquidityPool[]> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  return [
    {
      poolAddress: '0xpool1234567890abcdef1234567890abcdef1234',
      tokenA: '0x1234567890abcdef1234567890abcdef12345678',
      tokenB: '0xusdt567890abcdef1234567890abcdef12345678',
      symbolA: 'BTC',
      symbolB: 'USDT',
      liquidityUSD: 50000000 + Math.random() * 10000000,
      volume24h: 10000000 + Math.random() * 2000000,
      fee: 0.003,
      timestamp: Date.now(),
    },
    {
      poolAddress: '0xpool2abcdef1234567890abcdef1234567890ab',
      tokenA: '0xabcdef1234567890abcdef1234567890abcdef12',
      tokenB: '0xusdt567890abcdef1234567890abcdef12345678',
      symbolA: 'ETH',
      symbolB: 'USDT',
      liquidityUSD: 30000000 + Math.random() * 5000000,
      volume24h: 8000000 + Math.random() * 1000000,
      fee: 0.003,
      timestamp: Date.now(),
    },
  ];
}

// Mock CoinGecko API for sentiment
export async function fetchSentimentFromCoinGecko(): Promise<
  MarketSentiment[]
> {
  await new Promise((resolve) => setTimeout(resolve, 100));

  return [
    {
      tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
      symbol: 'BTC',
      sentimentScore: 0.6 + Math.random() * 0.2,
      bullishPercent: 65 + Math.random() * 10,
      bearishPercent: 35 - Math.random() * 10,
      socialVolume: 50000 + Math.random() * 10000,
      trendingRank: 1,
      timestamp: Date.now(),
    },
    {
      tokenAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
      symbol: 'ETH',
      sentimentScore: 0.5 + Math.random() * 0.3,
      bullishPercent: 60 + Math.random() * 15,
      bearishPercent: 40 - Math.random() * 15,
      socialVolume: 30000 + Math.random() * 5000,
      trendingRank: 2,
      timestamp: Date.now(),
    },
    {
      tokenAddress: '0x9876543210fedcba9876543210fedcba98765432',
      symbol: 'SOL',
      sentimentScore: 0.4 + Math.random() * 0.4,
      bullishPercent: 55 + Math.random() * 20,
      bearishPercent: 45 - Math.random() * 20,
      socialVolume: 20000 + Math.random() * 5000,
      trendingRank: 3,
      timestamp: Date.now(),
    },
  ];
}
