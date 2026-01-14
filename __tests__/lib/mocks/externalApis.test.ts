import {
  fetchPricesFromAster,
  fetchFundingRatesFromPancakeSwap,
  fetchLiquidityFromDEX,
  fetchSentimentFromCoinGecko,
} from '@/lib/mocks/externalApis';

describe('External API Mocks', () => {
  describe('fetchPricesFromAster', () => {
    it('should return an array of token prices', async () => {
      const prices = await fetchPricesFromAster();

      expect(Array.isArray(prices)).toBe(true);
      expect(prices.length).toBeGreaterThan(0);
      expect(prices[0]).toHaveProperty('tokenAddress');
      expect(prices[0]).toHaveProperty('symbol');
      expect(prices[0]).toHaveProperty('price');
      expect(prices[0]).toHaveProperty('priceChange24h');
      expect(prices[0]).toHaveProperty('volume24h');
    });

    it('should filter by token addresses when provided', async () => {
      const tokenAddress = '0x1234567890abcdef1234567890abcdef12345678';
      const prices = await fetchPricesFromAster([tokenAddress]);

      expect(prices.length).toBeGreaterThan(0);
      expect(prices.every((p) => p.tokenAddress === tokenAddress)).toBe(true);
    });

    it('should include proper timestamp', async () => {
      const prices = await fetchPricesFromAster();
      const now = Date.now();

      expect(prices[0].timestamp).toBeLessThanOrEqual(now);
      expect(prices[0].timestamp).toBeGreaterThan(now - 1000);
    });
  });

  describe('fetchFundingRatesFromPancakeSwap', () => {
    it('should return an array of funding rates', async () => {
      const rates = await fetchFundingRatesFromPancakeSwap();

      expect(Array.isArray(rates)).toBe(true);
      expect(rates.length).toBeGreaterThan(0);
      expect(rates[0]).toHaveProperty('tokenAddress');
      expect(rates[0]).toHaveProperty('fundingRate');
      expect(rates[0]).toHaveProperty('fundingInterval');
      expect(rates[0]).toHaveProperty('openInterest');
    });

    it('should have valid funding interval', async () => {
      const rates = await fetchFundingRatesFromPancakeSwap();

      expect(rates[0].fundingInterval).toBe(28800);
    });

    it('should have future nextFundingTime', async () => {
      const rates = await fetchFundingRatesFromPancakeSwap();
      const now = Date.now();

      expect(rates[0].nextFundingTime).toBeGreaterThan(now);
    });
  });

  describe('fetchLiquidityFromDEX', () => {
    it('should return an array of liquidity pools', async () => {
      const pools = await fetchLiquidityFromDEX();

      expect(Array.isArray(pools)).toBe(true);
      expect(pools.length).toBeGreaterThan(0);
      expect(pools[0]).toHaveProperty('poolAddress');
      expect(pools[0]).toHaveProperty('liquidityUSD');
      expect(pools[0]).toHaveProperty('volume24h');
      expect(pools[0]).toHaveProperty('fee');
    });

    it('should have valid fee structure', async () => {
      const pools = await fetchLiquidityFromDEX();

      expect(pools[0].fee).toBe(0.003);
      expect(pools[0].liquidityUSD).toBeGreaterThan(0);
    });
  });

  describe('fetchSentimentFromCoinGecko', () => {
    it('should return an array of market sentiment', async () => {
      const sentiment = await fetchSentimentFromCoinGecko();

      expect(Array.isArray(sentiment)).toBe(true);
      expect(sentiment.length).toBeGreaterThan(0);
      expect(sentiment[0]).toHaveProperty('tokenAddress');
      expect(sentiment[0]).toHaveProperty('sentimentScore');
      expect(sentiment[0]).toHaveProperty('bullishPercent');
      expect(sentiment[0]).toHaveProperty('bearishPercent');
    });

    it('should have sentiment score in valid range', async () => {
      const sentiment = await fetchSentimentFromCoinGecko();

      expect(sentiment[0].sentimentScore).toBeGreaterThanOrEqual(-1);
      expect(sentiment[0].sentimentScore).toBeLessThanOrEqual(1);
    });

    it('should have valid percentage values', async () => {
      const sentiment = await fetchSentimentFromCoinGecko();

      expect(sentiment[0].bullishPercent).toBeGreaterThanOrEqual(0);
      expect(sentiment[0].bullishPercent).toBeLessThanOrEqual(100);
      expect(sentiment[0].bearishPercent).toBeGreaterThanOrEqual(0);
      expect(sentiment[0].bearishPercent).toBeLessThanOrEqual(100);
    });
  });
});
