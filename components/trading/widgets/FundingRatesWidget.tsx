'use client';

import { useFundingRates } from '@/lib/hooks/useMarketData';
import { ArrowUp, ArrowDown, Clock } from 'lucide-react';

export default function FundingRatesWidget() {
  const { data: fundingRates, isLoading, isError } = useFundingRates();

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (isError || !fundingRates || fundingRates.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-gray-500">
        No funding rate data available
      </div>
    );
  }

  const formatFundingRate = (rate: number) => {
    return `${(rate * 100).toFixed(4)}%`;
  };

  const formatTimeUntil = (timestamp: number) => {
    const diff = timestamp - Date.now();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {fundingRates.map((rate) => (
        <div
          key={rate.tokenAddress}
          className="p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-500 transition-colors"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-gray-900 dark:text-white">
              {rate.symbol}
            </span>
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded ${
                rate.fundingRate >= 0
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                  : 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300'
              }`}
            >
              {rate.fundingRate >= 0 ? (
                <ArrowUp className="w-3 h-3" />
              ) : (
                <ArrowDown className="w-3 h-3" />
              )}
              <span className="text-sm font-medium">
                {formatFundingRate(rate.fundingRate)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 dark:text-gray-400">
            <div>
              <span className="font-medium">Open Interest:</span>
              <div className="text-gray-900 dark:text-white">
                ${(rate.openInterest / 1e6).toFixed(2)}M
              </div>
            </div>
            <div>
              <span className="font-medium flex items-center gap-1">
                <Clock className="w-3 h-3" />
                Next Funding:
              </span>
              <div className="text-gray-900 dark:text-white">
                {formatTimeUntil(rate.nextFundingTime)}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
