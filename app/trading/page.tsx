'use client';

import MarketInsightsDashboard from '@/components/trading/MarketInsightsDashboard';
import PositionAnalyticsWidget from '@/components/trading/widgets/PositionAnalyticsWidget';
import MemecoinRadarWidget from '@/components/trading/widgets/MemecoinRadarWidget';
import { useWebSocketConnection } from '@/lib/hooks/useMarketData';
import { Activity, Settings, LayoutDashboard } from 'lucide-react';
import { useState } from 'react';

export default function TradingPage() {
  const { isConnected } = useWebSocketConnection();
  const [showPositions, setShowPositions] = useState(true);
  const [showMemecoin, setShowMemecoin] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="max-w-screen-2xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <LayoutDashboard className="w-6 h-6 text-blue-600" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Trading Dashboard
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Real-time market insights and analytics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div
                className={`w-2 h-2 rounded-full ${
                  isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
                }`}
              />
              <span className="text-sm text-gray-600 dark:text-gray-400">
                {isConnected ? 'Live' : 'Disconnected'}
              </span>
              <Activity className="w-4 h-4 text-gray-600 dark:text-gray-400" />
            </div>

            <button
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              title="Dashboard Settings"
            >
              <Settings className="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto p-4 space-y-4">
        {/* Main Market Dashboard */}
        <section>
          <MarketInsightsDashboard />
        </section>

        {/* Additional Widgets */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {showPositions && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Position Analytics
                </h2>
                <button
                  onClick={() => setShowPositions(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ×
                </button>
              </div>
              <PositionAnalyticsWidget />
            </div>
          )}

          {showMemecoin && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  Memecoin Radar
                </h2>
                <button
                  onClick={() => setShowMemecoin(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ×
                </button>
              </div>
              <MemecoinRadarWidget />
            </div>
          )}
        </div>

        {/* Quick Actions */}
        {(!showPositions || !showMemecoin) && (
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Restore hidden widgets:
              </span>
              <div className="flex gap-2">
                {!showPositions && (
                  <button
                    onClick={() => setShowPositions(true)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    Position Analytics
                  </button>
                )}
                {!showMemecoin && (
                  <button
                    onClick={() => setShowMemecoin(true)}
                    className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                  >
                    Memecoin Radar
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 py-4 mt-8">
        <div className="max-w-screen-2xl mx-auto px-4 text-center text-sm text-gray-600 dark:text-gray-400">
          Market data updates in real-time. Last update:{' '}
          {new Date().toLocaleTimeString()}
        </div>
      </footer>
    </div>
  );
}
