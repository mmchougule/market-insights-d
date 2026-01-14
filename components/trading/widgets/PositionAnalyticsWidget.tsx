'use client';

import { useState, useEffect } from 'react';
import {
  UserPosition,
  PositionMetrics,
  TokenPrice,
} from '@/lib/types/market-data';
import { usePrices } from '@/lib/hooks/useMarketData';
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  DollarSign,
  Percent,
} from 'lucide-react';

// Mock user positions (in production, would fetch from wallet)
const mockPositions: UserPosition[] = [
  {
    tokenAddress: '0x1234567890abcdef1234567890abcdef12345678',
    symbol: 'BTC',
    entryPrice: 44000,
    currentPrice: 45000,
    amount: 0.5,
    side: 'long',
    leverage: 2,
    liquidationPrice: 38000,
    unrealizedPnl: 500,
    unrealizedPnlPercent: 2.27,
    timestamp: Date.now(),
  },
  {
    tokenAddress: '0xabcdef1234567890abcdef1234567890abcdef12',
    symbol: 'ETH',
    entryPrice: 2600,
    currentPrice: 2500,
    amount: 2,
    side: 'long',
    leverage: 3,
    liquidationPrice: 2200,
    unrealizedPnl: -200,
    unrealizedPnlPercent: -3.85,
    timestamp: Date.now(),
  },
];

export default function PositionAnalyticsWidget() {
  const { data: prices } = usePrices();
  const [positions, setPositions] = useState<UserPosition[]>(mockPositions);
  const [metrics, setMetrics] = useState<PositionMetrics>({
    totalValue: 0,
    totalPnl: 0,
    totalPnlPercent: 0,
    exposure: { long: 0, short: 0 },
    riskScore: 0,
    marginUsage: 0,
  });

  useEffect(() => {
    // Update positions with real-time prices
    if (prices) {
      const updatedPositions = positions.map((pos) => {
        const currentPrice = prices.find(
          (p) => p.tokenAddress === pos.tokenAddress
        );
        if (currentPrice) {
          const priceDiff = currentPrice.price - pos.entryPrice;
          const pnl = priceDiff * pos.amount * (pos.side === 'long' ? 1 : -1);
          const pnlPercent = (priceDiff / pos.entryPrice) * 100;

          return {
            ...pos,
            currentPrice: currentPrice.price,
            unrealizedPnl: pnl,
            unrealizedPnlPercent: pnlPercent,
          };
        }
        return pos;
      });

      setPositions(updatedPositions);

      // Calculate metrics
      const totalPnl = updatedPositions.reduce(
        (sum, pos) => sum + pos.unrealizedPnl,
        0
      );
      const totalValue = updatedPositions.reduce(
        (sum, pos) => sum + pos.currentPrice * pos.amount,
        0
      );
      const longExposure = updatedPositions
        .filter((p) => p.side === 'long')
        .reduce((sum, pos) => sum + pos.currentPrice * pos.amount, 0);
      const shortExposure = updatedPositions
        .filter((p) => p.side === 'short')
        .reduce((sum, pos) => sum + pos.currentPrice * pos.amount, 0);

      // Simple risk score calculation
      const avgLeverage =
        updatedPositions.reduce((sum, pos) => sum + pos.leverage, 0) /
        updatedPositions.length;
      const riskScore = Math.min(
        100,
        (avgLeverage / 10) * 50 + (Math.abs(totalPnl) / totalValue) * 50
      );

      setMetrics({
        totalValue,
        totalPnl,
        totalPnlPercent: (totalPnl / totalValue) * 100,
        exposure: { long: longExposure, short: shortExposure },
        riskScore,
        marginUsage: (avgLeverage / 10) * 100,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prices]);

  const getLiquidationDistance = (position: UserPosition): number => {
    return (
      ((position.currentPrice - position.liquidationPrice) /
        position.currentPrice) *
      100
    );
  };

  return (
    <div className="space-y-4">
      {/* Overview Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <DollarSign className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              Total Value
            </span>
          </div>
          <div className="text-lg font-bold text-gray-900 dark:text-white">
            ${metrics.totalValue.toFixed(2)}
          </div>
        </div>

        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <Percent className="w-4 h-4 text-green-600 dark:text-green-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              Total PnL
            </span>
          </div>
          <div
            className={`text-lg font-bold ${
              metrics.totalPnl >= 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {metrics.totalPnl >= 0 ? '+' : ''}${metrics.totalPnl.toFixed(2)} (
            {metrics.totalPnlPercent.toFixed(2)}%)
          </div>
        </div>

        <div className="p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              Risk Score
            </span>
          </div>
          <div className="text-lg font-bold text-gray-900 dark:text-white">
            {metrics.riskScore.toFixed(1)}/100
          </div>
        </div>

        <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            <span className="text-xs text-gray-600 dark:text-gray-400">
              Margin Usage
            </span>
          </div>
          <div className="text-lg font-bold text-gray-900 dark:text-white">
            {metrics.marginUsage.toFixed(1)}%
          </div>
        </div>
      </div>

      {/* Positions List */}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">
          Open Positions
        </h3>
        {positions.map((position) => {
          const liquidationDistance = getLiquidationDistance(position);
          const isNearLiquidation = liquidationDistance < 20;

          return (
            <div
              key={position.tokenAddress}
              className={`p-4 border rounded-lg ${
                isNearLiquidation
                  ? 'border-red-500 bg-red-50 dark:bg-red-900/20'
                  : 'border-gray-200 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {position.symbol}
                  </span>
                  <span
                    className={`px-2 py-0.5 text-xs rounded ${
                      position.side === 'long'
                        ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                        : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
                    }`}
                  >
                    {position.side.toUpperCase()} {position.leverage}x
                  </span>
                </div>
                <div
                  className={`flex items-center gap-1 ${
                    position.unrealizedPnl >= 0
                      ? 'text-green-600'
                      : 'text-red-600'
                  }`}
                >
                  {position.unrealizedPnl >= 0 ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span className="font-semibold">
                    {position.unrealizedPnl >= 0 ? '+' : ''}$
                    {position.unrealizedPnl.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-xs text-gray-600 dark:text-gray-400">
                <div>
                  <span className="font-medium">Entry:</span>
                  <div className="text-gray-900 dark:text-white">
                    ${position.entryPrice.toFixed(2)}
                  </div>
                </div>
                <div>
                  <span className="font-medium">Current:</span>
                  <div className="text-gray-900 dark:text-white">
                    ${position.currentPrice.toFixed(2)}
                  </div>
                </div>
                <div>
                  <span className="font-medium">Liq. Distance:</span>
                  <div
                    className={`${
                      isNearLiquidation ? 'text-red-600 font-bold' : 'text-gray-900 dark:text-white'
                    }`}
                  >
                    {liquidationDistance.toFixed(2)}%
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
