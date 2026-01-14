'use client';

import { useRealtimePrices } from '@/lib/hooks/useMarketData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function PriceChart() {
  const { data: prices, isLoading, isError } = useRealtimePrices();

  if (isLoading) {
    return (
      <div className="h-96 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (isError || !prices || prices.length === 0) {
    return (
      <div className="h-96 flex items-center justify-center text-gray-500">
        Failed to load price data
      </div>
    );
  }

  // Prepare data for chart
  const chartData = prices.map((price) => ({
    name: price.symbol,
    price: price.price,
    change: price.priceChange24h,
  }));

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {prices.slice(0, 3).map((price) => (
          <div
            key={price.tokenAddress}
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">
                {price.symbol}
              </span>
              <div
                className={`flex items-center gap-1 ${
                  price.priceChange24h >= 0 ? 'text-green-500' : 'text-red-500'
                }`}
              >
                {price.priceChange24h >= 0 ? (
                  <TrendingUp className="w-4 h-4" />
                ) : (
                  <TrendingDown className="w-4 h-4" />
                )}
                <span className="text-sm font-medium">
                  {price.priceChange24h >= 0 ? '+' : ''}
                  {price.priceChange24h.toFixed(2)}%
                </span>
              </div>
            </div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              ${price.price.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Vol: ${(price.volume24h / 1e6).toFixed(2)}M
            </div>
          </div>
        ))}
      </div>

      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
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
            />
            <Legend />
            <Line
              type="monotone"
              dataKey="price"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
