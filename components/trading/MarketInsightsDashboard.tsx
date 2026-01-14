'use client';

import { useWebSocketConnection } from '@/lib/hooks/useMarketData';
import PriceChart from './charts/PriceChart';
import FundingRatesWidget from './widgets/FundingRatesWidget';
import LiquidityHeatmap from './widgets/LiquidityHeatmap';
import { Activity } from 'lucide-react';

export default function MarketInsightsDashboard() {
  const { isConnected } = useWebSocketConnection();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <header className="mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Market Insights Dashboard
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Real-time cryptocurrency market analytics
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-green-500' : 'bg-red-500'
              }`}
            />
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {isConnected ? 'Live' : 'Disconnected'}
            </span>
            <Activity className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Price Chart
          </h2>
          <PriceChart />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Funding Rates
          </h2>
          <FundingRatesWidget />
        </div>

        <div className="lg:col-span-2 xl:col-span-3 bg-white dark:bg-gray-800 rounded-lg shadow p-4">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">
            Liquidity Heatmap
          </h2>
          <LiquidityHeatmap />
        </div>
      </div>
    </div>
  );
}
