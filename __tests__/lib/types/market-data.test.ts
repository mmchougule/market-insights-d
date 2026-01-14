import {
  TokenPrice,
  FundingRate,
  LiquidityDepth,
  MarketSentiment,
  UserPosition,
  TrendingToken,
} from '@/lib/types/market-data';

describe('Market Data Types', () => {
  it('should create TokenPrice object with correct structure', () => {
    const tokenPrice: TokenPrice = {
      tokenAddress: '0x123',
      symbol: 'BTC',
      name: 'Bitcoin',
      price: 50000,
      priceChange24h: 5.5,
      volume24h: 1000000,
      marketCap: 1000000000,
      timestamp: Date.now(),
    };

    expect(tokenPrice).toHaveProperty('tokenAddress');
    expect(tokenPrice).toHaveProperty('price');
    expect(typeof tokenPrice.price).toBe('number');
  });

  it('should create FundingRate object with correct structure', () => {
    const fundingRate: FundingRate = {
      tokenAddress: '0x123',
      symbol: 'BTC',
      fundingRate: 0.01,
      fundingInterval: 28800,
      nextFundingTime: Date.now() + 28800000,
      openInterest: 50000000,
      timestamp: Date.now(),
    };

    expect(fundingRate).toHaveProperty('fundingRate');
    expect(fundingRate).toHaveProperty('openInterest');
    expect(typeof fundingRate.fundingRate).toBe('number');
  });

  it('should create MarketSentiment object with correct structure', () => {
    const sentiment: MarketSentiment = {
      tokenAddress: '0x123',
      symbol: 'BTC',
      sentimentScore: 0.75,
      bullishPercent: 75,
      bearishPercent: 25,
      socialVolume: 10000,
      trendingRank: 1,
      timestamp: Date.now(),
    };

    expect(sentiment).toHaveProperty('sentimentScore');
    expect(sentiment.sentimentScore).toBeGreaterThanOrEqual(-1);
    expect(sentiment.sentimentScore).toBeLessThanOrEqual(1);
  });
});
