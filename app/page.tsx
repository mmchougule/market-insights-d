import Link from 'next/link';
import { TrendingUp, BarChart3, Activity } from 'lucide-react';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-8 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="max-w-4xl w-full text-center space-y-8">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Market Insights Dashboard
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            Real-time cryptocurrency market analytics and trading insights
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-12">
          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <TrendingUp className="w-12 h-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
              Live Prices
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Real-time price updates with WebSocket technology
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <BarChart3 className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
              Market Analytics
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Funding rates, liquidity, and sentiment analysis
            </p>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <Activity className="w-12 h-12 text-purple-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
              Position Tracking
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Monitor your positions and calculate PnL in real-time
            </p>
          </div>
        </div>

        <div>
          <Link
            href="/trading"
            className="inline-block px-8 py-4 text-lg font-semibold text-white bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Launch Dashboard
          </Link>
        </div>

        <div className="text-sm text-gray-500 dark:text-gray-400 mt-8">
          Powered by Next.js 14 • TailwindCSS • React Query • WebSockets
        </div>
      </div>
    </main>
  );
}
