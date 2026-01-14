import {
  TokenPrice,
  FundingRate,
  LiquidityPool,
  MarketSentiment,
  TrendingToken,
  WSMessage,
  PriceUpdate,
  ApiResponse,
} from '@/lib/types/market-data';

export class MarketDataService {
  private baseUrl: string;
  private ws: WebSocket | null = null;
  private wsListeners: Map<string, Set<(data: any) => void>> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;

  constructor(baseUrl: string = '') {
    this.baseUrl = baseUrl || (typeof window !== 'undefined' ? window.location.origin : '');
  }

  // Price Methods
  async getPrices(tokenAddresses?: string[]): Promise<TokenPrice[]> {
    try {
      const params = tokenAddresses
        ? `?tokens=${tokenAddresses.join(',')}`
        : '';
      const response = await fetch(
        `${this.baseUrl}/api/market-data/prices${params}`,
        { next: { revalidate: 30 } }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<TokenPrice[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch prices');
      }

      return result.data || [];
    } catch (error) {
      console.error('Error fetching prices:', error);
      throw error;
    }
  }

  // Funding Rate Methods
  async getFundingRates(): Promise<FundingRate[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/market-data/funding-rates`,
        { next: { revalidate: 60 } }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<FundingRate[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch funding rates');
      }

      return result.data || [];
    } catch (error) {
      console.error('Error fetching funding rates:', error);
      throw error;
    }
  }

  // Liquidity Methods
  async getLiquidityPools(): Promise<LiquidityPool[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/market-data/liquidity`,
        { next: { revalidate: 60 } }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<LiquidityPool[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch liquidity pools');
      }

      return result.data || [];
    } catch (error) {
      console.error('Error fetching liquidity pools:', error);
      throw error;
    }
  }

  // Sentiment Methods
  async getMarketSentiment(): Promise<MarketSentiment[]> {
    try {
      const response = await fetch(
        `${this.baseUrl}/api/market-data/sentiment`,
        { next: { revalidate: 120 } }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result: ApiResponse<MarketSentiment[]> = await response.json();

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch market sentiment');
      }

      return result.data || [];
    } catch (error) {
      console.error('Error fetching market sentiment:', error);
      throw error;
    }
  }

  // Trending Tokens (derived from sentiment and price data)
  async getTrendingTokens(limit: number = 10): Promise<TrendingToken[]> {
    try {
      const [prices, sentiment] = await Promise.all([
        this.getPrices(),
        this.getMarketSentiment(),
      ]);

      // Combine price and sentiment data to create trending tokens
      const trendingMap = new Map<string, TrendingToken>();

      prices.forEach((price) => {
        const sent = sentiment.find((s) => s.tokenAddress === price.tokenAddress);
        if (sent && sent.trendingRank) {
          trendingMap.set(price.tokenAddress, {
            tokenAddress: price.tokenAddress,
            symbol: price.symbol,
            name: price.name,
            price: price.price,
            priceChange24h: price.priceChange24h,
            volume24h: price.volume24h,
            volumeChange24h: 0, // Would need historical data
            marketCap: price.marketCap,
            holders: 0, // Would need blockchain data
            riskScore: this.calculateRiskScore(price, sent),
            trendingRank: sent.trendingRank,
            timestamp: price.timestamp,
          });
        }
      });

      return Array.from(trendingMap.values())
        .sort((a, b) => a.trendingRank - b.trendingRank)
        .slice(0, limit);
    } catch (error) {
      console.error('Error fetching trending tokens:', error);
      throw error;
    }
  }

  // WebSocket Methods
  connectWebSocket(): void {
    if (typeof window === 'undefined') return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001';

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.reconnectAttempts = 0;
      };

      this.ws.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);
          this.notifyListeners(message.type, message.data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.attemptReconnect();
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
      this.attemptReconnect();
    }
  }

  disconnectWebSocket(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  subscribeToUpdates(
    type: 'price' | 'funding' | 'liquidity' | 'sentiment',
    callback: (data: any) => void
  ): () => void {
    if (!this.wsListeners.has(type)) {
      this.wsListeners.set(type, new Set());
    }

    this.wsListeners.get(type)!.add(callback);

    // Return unsubscribe function
    return () => {
      this.wsListeners.get(type)?.delete(callback);
    };
  }

  private notifyListeners(type: string, data: any): void {
    const listeners = this.wsListeners.get(type);
    if (listeners) {
      listeners.forEach((callback) => callback(data));
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);

    console.log(`Attempting to reconnect in ${delay}ms...`);
    setTimeout(() => {
      this.connectWebSocket();
    }, delay);
  }

  private calculateRiskScore(
    price: TokenPrice,
    sentiment: MarketSentiment
  ): number {
    // Simple risk score calculation (0-100)
    const volatility = Math.abs(price.priceChange24h) / 100;
    const sentimentRisk = (1 - Math.abs(sentiment.sentimentScore)) / 2;
    const volumeRisk = price.volume24h < 1000000 ? 0.5 : 0;

    return Math.min(100, (volatility + sentimentRisk + volumeRisk) * 100);
  }
}

// Singleton instance
export const marketDataService = new MarketDataService();
