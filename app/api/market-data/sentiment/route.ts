import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/middleware/rateLimit';
import { redisCache } from '@/lib/cache/redis';
import { fetchSentimentFromCoinGecko } from '@/lib/mocks/externalApis';
import { ApiResponse, MarketSentiment } from '@/lib/types/market-data';

const CACHE_TTL = 120; // 120 seconds (2 minutes)
const RATE_LIMIT_CONFIG = {
  windowMs: 60000, // 1 minute
  maxRequests: 30,
};

async function handleRequest(req: NextRequest): Promise<NextResponse> {
  try {
    const cacheKey = 'sentiment:all';

    // Try to get from cache
    await redisCache.connect();
    const cached = await redisCache.get<MarketSentiment[]>(cacheKey);

    if (cached) {
      const response: ApiResponse<MarketSentiment[]> = {
        success: true,
        data: cached,
        timestamp: Date.now(),
      };
      return NextResponse.json(response);
    }

    // Fetch fresh data
    const sentiment = await fetchSentimentFromCoinGecko();

    // Cache the result
    await redisCache.set(cacheKey, sentiment, CACHE_TTL);

    const response: ApiResponse<MarketSentiment[]> = {
      success: true,
      data: sentiment,
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching sentiment data:', error);
    const response: ApiResponse<MarketSentiment[]> = {
      success: false,
      error: 'Failed to fetch sentiment data',
      timestamp: Date.now(),
    };
    return NextResponse.json(response, { status: 500 });
  }
}

const rateLimitedHandler = createRateLimiter(RATE_LIMIT_CONFIG)(handleRequest);

export async function GET(req: NextRequest) {
  return rateLimitedHandler(req);
}
