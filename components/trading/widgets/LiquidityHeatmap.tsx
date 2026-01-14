'use client';

import { useLiquidityPools } from '@/lib/hooks/useMarketData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { Droplet } from 'lucide-react';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

export default function LiquidityHeatmap() {
  const { data: pools, isLoading, isError } = useLiquidityPools();

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (isError || !pools || pools.length === 0) {
    return (
      <div className="h-96 flex items-center justify-center text-gray-500">
        No liquidity data available
      </div>
    );
  }

  const chartData = pools.map((pool) => ({
    name: `${pool.symbolA}/${pool.symbolB}`,
    liquidity: pool.liquidityUSD / 1e6, // Convert to millions
    volume: pool.volume24h / 1e6,
    fee: pool.fee * 100,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {pools.map((pool, index) => (
          <div
            key={pool.poolAddress}
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
          >
            <div className="flex items-center gap-2 mb-2">
              <Droplet className="w-5 h-5 text-blue-500" />
              <span className="font-semibold text-gray-900 dark:text-white">
                {pool.symbolA}/{pool.symbolB}
              </span>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  Liquidity:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  ${(pool.liquidityUSD / 1e6).toFixed(2)}M
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">
                  24h Volume:
                </span>
                <span className="font-medium text-gray-900 dark:text-white">
                  ${(pool.volume24h / 1e6).toFixed(2)}M
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Fee:</span>
                <span className="font-medium text-gray-900 dark:text-white">
                  {(pool.fee * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
            <XAxis dataKey="name" className="text-sm" />
            <YAxis className="text-sm" />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                border: 'none',
                borderRadius: '8px',
                color: 'white',
              }}
              formatter={(value: number, name: string) => {
                if (name === 'fee') return `${value.toFixed(2)}%`;
                return `$${value.toFixed(2)}M`;
              }}
            />
            <Legend />
            <Bar dataKey="liquidity" name="Liquidity (M)" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
            <Bar dataKey="volume" name="Volume (M)" fill="#82ca9d" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
