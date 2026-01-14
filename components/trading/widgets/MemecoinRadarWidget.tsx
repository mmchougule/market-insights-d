'use client';

import { useTrendingTokens, useMarketSentiment } from '@/lib/hooks/useMarketData';
import { Rocket, TrendingUp, AlertCircle, Users, Zap } from 'lucide-react';

export default function MemecoinRadarWidget() {
  const { data: trendingTokens, isLoading, isError } = useTrendingTokens(10);
  const { data: sentiment } = useMarketSentiment();

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (isError || !trendingTokens || trendingTokens.length === 0) {
    return (
      <div className="h-96 flex items-center justify-center text-gray-500">
        No trending tokens available
      </div>
    );
  }

  const getRiskLevel = (riskScore?: number) => {
    if (!riskScore) return 'unknown';
    if (riskScore < 30) return 'low';
    if (riskScore < 60) return 'medium';
    return 'high';
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'low':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      case 'high':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default:
        return 'text-gray-600 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const isVolumeSpike = (volumeChange24h: number) => {
    return volumeChange24h > 50; // 50% increase threshold
  };

  const isNewLaunch = (launchDate?: number) => {
    if (!launchDate) return false;
    const daysSinceLaunch = (Date.now() - launchDate) / (1000 * 60 * 60 * 24);
    return daysSinceLaunch < 7; // Less than 7 days old
  };

  return (
    <div className="space-y-4">
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg text-white">
          <div className="flex items-center gap-2 mb-1">
            <Rocket className="w-4 h-4" />
            <span className="text-xs">Trending</span>
          </div>
          <div className="text-2xl font-bold">{trendingTokens.length}</div>
        </div>

        <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg text-white">
          <div className="flex items-center gap-2 mb-1">
            <Zap className="w-4 h-4" />
            <span className="text-xs">Volume Spikes</span>
          </div>
          <div className="text-2xl font-bold">
            {
              trendingTokens.filter((t) => isVolumeSpike(t.volumeChange24h))
                .length
            }
          </div>
        </div>

        <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg text-white">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4" />
            <span className="text-xs">New Launches</span>
          </div>
          <div className="text-2xl font-bold">
            {trendingTokens.filter((t) => isNewLaunch(t.launchDate)).length}
          </div>
        </div>
      </div>

      {/* Trending Tokens List */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {trendingTokens.map((token, index) => {
          const riskLevel = getRiskLevel(token.riskScore);
          const hasVolumeSpike = isVolumeSpike(token.volumeChange24h);
          const isNew = isNewLaunch(token.launchDate);
          const tokenSentiment = sentiment?.find(
            (s) => s.tokenAddress === token.tokenAddress
          );

          return (
            <div
              key={token.tokenAddress}
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 transition-colors"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full flex items-center justify-center text-white font-bold">
                    #{token.trendingRank}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                      {token.symbol}
                      {isNew && (
                        <span className="px-2 py-0.5 text-xs bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300 rounded">
                          NEW
                        </span>
                      )}
                      {hasVolumeSpike && (
                        <Zap className="w-4 h-4 text-yellow-500" />
                      )}
                    </div>
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {token.name}
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-center gap-1 ${
                    token.priceChange24h >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  <span className="font-semibold text-sm">
                    {token.priceChange24h >= 0 ? '+' : ''}
                    {token.priceChange24h.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs mb-2">
                <div>
                  <span className="text-gray-600 dark:text-gray-400">
                    Price:
                  </span>
                  <div className="font-medium text-gray-900 dark:text-white">
                    ${token.price.toFixed(6)}
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">
                    Volume:
                  </span>
                  <div className="font-medium text-gray-900 dark:text-white">
                    ${(token.volume24h / 1e6).toFixed(2)}M
                  </div>
                </div>
                <div>
                  <span className="text-gray-600 dark:text-gray-400">
                    Market Cap:
                  </span>
                  <div className="font-medium text-gray-900 dark:text-white">
                    ${(token.marketCap / 1e6).toFixed(2)}M
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded text-xs ${getRiskColor(
                    riskLevel
                  )}`}
                >
                  <AlertCircle className="w-3 h-3" />
                  <span className="font-medium">
                    Risk: {riskLevel.toUpperCase()}
                  </span>
                </div>

                {tokenSentiment && (
                  <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400">
                    <span>Sentiment:</span>
                    <div
                      className={`font-medium ${
                        tokenSentiment.sentimentScore > 0.3
                          ? 'text-green-600'
                          : tokenSentiment.sentimentScore < -0.3
                          ? 'text-red-600'
                          : 'text-yellow-600'
                      }`}
                    >
                      {tokenSentiment.bullishPercent.toFixed(0)}% Bullish
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
