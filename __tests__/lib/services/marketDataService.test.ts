import { MarketDataService } from '@/lib/services/marketDataService';

// Mock global fetch
global.fetch = jest.fn();

describe('MarketDataService', () => {
  let service: MarketDataService;

  beforeEach(() => {
    service = new MarketDataService('http://localhost:3000');
    jest.clearAllMocks();
  });

  describe('getPrices', () => {
    it('should fetch prices successfully', async () => {
      const mockPrices = [
        {
          tokenAddress: '0x123',
          symbol: 'BTC',
          name: 'Bitcoin',
          price: 50000,
          priceChange24h: 5.5,
          volume24h: 1000000,
          marketCap: 1000000000,
          timestamp: Date.now(),
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockPrices }),
      });

      const result = await service.getPrices();

      expect(result).toEqual(mockPrices);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/market-data/prices',
        expect.any(Object)
      );
    });

    it('should handle errors gracefully', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      await expect(service.getPrices()).rejects.toThrow();
    });

    it('should filter by token addresses', async () => {
      const mockPrices = [
        {
          tokenAddress: '0x123',
          symbol: 'BTC',
          name: 'Bitcoin',
          price: 50000,
          priceChange24h: 5.5,
          volume24h: 1000000,
          marketCap: 1000000000,
          timestamp: Date.now(),
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockPrices }),
      });

      await service.getPrices(['0x123']);

      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/market-data/prices?tokens=0x123',
        expect.any(Object)
      );
    });
  });

  describe('getFundingRates', () => {
    it('should fetch funding rates successfully', async () => {
      const mockRates = [
        {
          tokenAddress: '0x123',
          symbol: 'BTC',
          fundingRate: 0.0001,
          fundingInterval: 28800,
          nextFundingTime: Date.now() + 28800000,
          openInterest: 50000000,
          timestamp: Date.now(),
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockRates }),
      });

      const result = await service.getFundingRates();

      expect(result).toEqual(mockRates);
      expect(global.fetch).toHaveBeenCalledWith(
        'http://localhost:3000/api/market-data/funding-rates',
        expect.any(Object)
      );
    });
  });

  describe('getLiquidityPools', () => {
    it('should fetch liquidity pools successfully', async () => {
      const mockPools = [
        {
          poolAddress: '0xpool123',
          tokenA: '0x123',
          tokenB: '0x456',
          symbolA: 'BTC',
          symbolB: 'USDT',
          liquidityUSD: 50000000,
          volume24h: 10000000,
          fee: 0.003,
          timestamp: Date.now(),
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockPools }),
      });

      const result = await service.getLiquidityPools();

      expect(result).toEqual(mockPools);
    });
  });

  describe('getMarketSentiment', () => {
    it('should fetch market sentiment successfully', async () => {
      const mockSentiment = [
        {
          tokenAddress: '0x123',
          symbol: 'BTC',
          sentimentScore: 0.75,
          bullishPercent: 75,
          bearishPercent: 25,
          socialVolume: 50000,
          trendingRank: 1,
          timestamp: Date.now(),
        },
      ];

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, data: mockSentiment }),
      });

      const result = await service.getMarketSentiment();

      expect(result).toEqual(mockSentiment);
    });
  });

  describe('getTrendingTokens', () => {
    it('should combine price and sentiment data', async () => {
      const mockPrices = [
        {
          tokenAddress: '0x123',
          symbol: 'BTC',
          name: 'Bitcoin',
          price: 50000,
          priceChange24h: 5.5,
          volume24h: 1000000,
          marketCap: 1000000000,
          timestamp: Date.now(),
        },
      ];

      const mockSentiment = [
        {
          tokenAddress: '0x123',
          symbol: 'BTC',
          sentimentScore: 0.75,
          bullishPercent: 75,
          bearishPercent: 25,
          socialVolume: 50000,
          trendingRank: 1,
          timestamp: Date.now(),
        },
      ];

      (global.fetch as jest.Mock)
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: mockPrices }),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ success: true, data: mockSentiment }),
        });

      const result = await service.getTrendingTokens(10);

      expect(result).toHaveLength(1);
      expect(result[0]).toHaveProperty('trendingRank', 1);
      expect(result[0]).toHaveProperty('riskScore');
    });
  });

  describe('WebSocket', () => {
    it('should subscribe and unsubscribe to updates', () => {
      const callback = jest.fn();
      const unsubscribe = service.subscribeToUpdates('price', callback);

      expect(typeof unsubscribe).toBe('function');

      unsubscribe();
    });
  });
});
