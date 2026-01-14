'use client';

import { useQuery, UseQueryResult } from '@tanstack/react-query';
import { marketDataService } from '@/lib/services/marketDataService';
import {
  TokenPrice,
  FundingRate,
  LiquidityPool,
  MarketSentiment,
  TrendingToken,
} from '@/lib/types/market-data';
import { useEffect, useState } from 'react';

// Prices Hook
export function usePrices(
  tokenAddresses?: string[],
  options?: { refetchInterval?: number }
): UseQueryResult<TokenPrice[], Error> {
  return useQuery({
    queryKey: ['prices', tokenAddresses],
    queryFn: () => marketDataService.getPrices(tokenAddresses),
    refetchInterval: options?.refetchInterval || 30000, // 30 seconds default
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

// Real-time Prices Hook with WebSocket
export function useRealtimePrices(tokenAddresses?: string[]) {
  const query = usePrices(tokenAddresses);
  const [realtimePrices, setRealtimePrices] = useState<TokenPrice[]>([]);

  useEffect(() => {
    if (query.data) {
      setRealtimePrices(query.data);
    }
  }, [query.data]);

  useEffect(() => {
    const unsubscribe = marketDataService.subscribeToUpdates(
      'price',
      (update) => {
        setRealtimePrices((prev) => {
          const index = prev.findIndex(
            (p) => p.tokenAddress === update.tokenAddress
          );
          if (index >= 0) {
            const updated = [...prev];
            updated[index] = { ...updated[index], ...update };
            return updated;
          }
          return prev;
        });
      }
    );

    return () => unsubscribe();
  }, []);

  return {
    ...query,
    data: realtimePrices,
  };
}

// Funding Rates Hook
export function useFundingRates(options?: {
  refetchInterval?: number;
}): UseQueryResult<FundingRate[], Error> {
  return useQuery({
    queryKey: ['funding-rates'],
    queryFn: () => marketDataService.getFundingRates(),
    refetchInterval: options?.refetchInterval || 60000, // 1 minute default
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

// Liquidity Pools Hook
export function useLiquidityPools(options?: {
  refetchInterval?: number;
}): UseQueryResult<LiquidityPool[], Error> {
  return useQuery({
    queryKey: ['liquidity-pools'],
    queryFn: () => marketDataService.getLiquidityPools(),
    refetchInterval: options?.refetchInterval || 60000, // 1 minute default
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

// Market Sentiment Hook
export function useMarketSentiment(options?: {
  refetchInterval?: number;
}): UseQueryResult<MarketSentiment[], Error> {
  return useQuery({
    queryKey: ['market-sentiment'],
    queryFn: () => marketDataService.getMarketSentiment(),
    refetchInterval: options?.refetchInterval || 120000, // 2 minutes default
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

// Trending Tokens Hook
export function useTrendingTokens(
  limit: number = 10,
  options?: { refetchInterval?: number }
): UseQueryResult<TrendingToken[], Error> {
  return useQuery({
    queryKey: ['trending-tokens', limit],
    queryFn: () => marketDataService.getTrendingTokens(limit),
    refetchInterval: options?.refetchInterval || 60000, // 1 minute default
    retry: 3,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
}

// WebSocket Connection Hook
export function useWebSocketConnection() {
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    marketDataService.connectWebSocket();
    setIsConnected(true);

    return () => {
      marketDataService.disconnectWebSocket();
      setIsConnected(false);
    };
  }, []);

  return { isConnected };
}
