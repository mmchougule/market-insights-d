/**
 * Integration test to verify complete dashboard functionality
 */

import { MarketDataService } from '@/lib/services/marketDataService';
import {
  fetchPricesFromAster,
  fetchFundingRatesFromPancakeSwap,
  fetchLiquidityFromDEX,
  fetchSentimentFromCoinGecko,
} from '@/lib/mocks/externalApis';

describe('Dashboard Integration Tests', () => {
  let service: MarketDataService;

  beforeEach(() => {
    service = new MarketDataService('http://localhost:3000');
  });

  describe('Data Flow - Mock APIs to Service', () => {
    it('should fetch and process price data from mock API', async () => {
      const prices = await fetchPricesFromAster();

      expect(prices).toBeDefined();
      expect(Array.isArray(prices)).toBe(true);
      expect(prices.length).toBeGreaterThan(0);

      prices.forEach((price) => {
        expect(price).toHaveProperty('tokenAddress');
        expect(price).toHaveProperty('symbol');
        expect(price).toHaveProperty('price');
        expect(typeof price.price).toBe('number');
        expect(price.price).toBeGreaterThan(0);
      });
    });

    it('should fetch and process funding rates from mock API', async () => {
      const rates = await fetchFundingRatesFromPancakeSwap();

      expect(rates).toBeDefined();
      expect(Array.isArray(rates)).toBe(true);
      expect(rates.length).toBeGreaterThan(0);

      rates.forEach((rate) => {
        expect(rate).toHaveProperty('fundingRate');
        expect(rate).toHaveProperty('nextFundingTime');
        expect(rate.nextFundingTime).toBeGreaterThan(Date.now());
      });
    });

    it('should fetch and process liquidity data from mock API', async () => {
      const pools = await fetchLiquidityFromDEX();

      expect(pools).toBeDefined();
      expect(Array.isArray(pools)).toBe(true);
      expect(pools.length).toBeGreaterThan(0);

      pools.forEach((pool) => {
        expect(pool).toHaveProperty('poolAddress');
        expect(pool).toHaveProperty('liquidityUSD');
        expect(pool.liquidityUSD).toBeGreaterThan(0);
      });
    });

    it('should fetch and process sentiment data from mock API', async () => {
      const sentiment = await fetchSentimentFromCoinGecko();

      expect(sentiment).toBeDefined();
      expect(Array.isArray(sentiment)).toBe(true);
      expect(sentiment.length).toBeGreaterThan(0);

      sentiment.forEach((s) => {
        expect(s).toHaveProperty('sentimentScore');
        expect(s.sentimentScore).toBeGreaterThanOrEqual(-1);
        expect(s.sentimentScore).toBeLessThanOrEqual(1);
      });
    });
  });

  describe('Complete User Flow', () => {
    it('should support complete dashboard data flow', async () => {
      // Simulate user opening dashboard

      // 1. Fetch initial data
      const prices = await fetchPricesFromAster();
      const rates = await fetchFundingRatesFromPancakeSwap();
      const pools = await fetchLiquidityFromDEX();
      const sentiment = await fetchSentimentFromCoinGecko();

      // 2. Verify all data loaded
      expect(prices.length).toBeGreaterThan(0);
      expect(rates.length).toBeGreaterThan(0);
      expect(pools.length).toBeGreaterThan(0);
      expect(sentiment.length).toBeGreaterThan(0);

      // 3. Verify data relationships
      const btcPrice = prices.find((p) => p.symbol === 'BTC');
      const btcSentiment = sentiment.find((s) => s.symbol === 'BTC');

      expect(btcPrice).toBeDefined();
      expect(btcSentiment).toBeDefined();
      expect(btcPrice?.tokenAddress).toBe(btcSentiment?.tokenAddress);

      // 4. Verify data freshness (timestamps within last second)
      const now = Date.now();
      expect(btcPrice?.timestamp).toBeGreaterThan(now - 1000);
      expect(btcPrice?.timestamp).toBeLessThanOrEqual(now);
    });

    it('should handle WebSocket subscription flow', () => {
      const callback = jest.fn();

      // Subscribe to updates
      const unsubscribe = service.subscribeToUpdates('price', callback);

      // Verify subscription
      expect(typeof unsubscribe).toBe('function');

      // Unsubscribe
      unsubscribe();

      // Verify unsubscribe works
      expect(callback).not.toHaveBeenCalled();
    });
  });

  describe('Performance Requirements', () => {
    it('should fetch price data within acceptable time', async () => {
      const start = Date.now();
      const prices = await fetchPricesFromAster();
      const duration = Date.now() - start;

      expect(prices.length).toBeGreaterThan(0);
      expect(duration).toBeLessThan(500); // Should complete in <500ms
    });

    it('should handle concurrent data fetches efficiently', async () => {
      const start = Date.now();

      const [prices, rates, pools, sentiment] = await Promise.all([
        fetchPricesFromAster(),
        fetchFundingRatesFromPancakeSwap(),
        fetchLiquidityFromDEX(),
        fetchSentimentFromCoinGecko(),
      ]);

      const duration = Date.now() - start;

      expect(prices.length).toBeGreaterThan(0);
      expect(rates.length).toBeGreaterThan(0);
      expect(pools.length).toBeGreaterThan(0);
      expect(sentiment.length).toBeGreaterThan(0);
      expect(duration).toBeLessThan(1000); // All requests should complete in <1s
    });
  });

  describe('Error Handling', () => {
    it('should handle empty token list gracefully', async () => {
      const prices = await fetchPricesFromAster([]);
      expect(Array.isArray(prices)).toBe(true);
    });

    it('should handle invalid token addresses gracefully', async () => {
      const prices = await fetchPricesFromAster(['invalid']);
      expect(Array.isArray(prices)).toBe(true);
      expect(prices.length).toBe(0);
    });
  });
});
