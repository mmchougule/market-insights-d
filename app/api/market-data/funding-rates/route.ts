import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/middleware/rateLimit';
import { redisCache } from '@/lib/cache/redis';
import { fetchFundingRatesFromPancakeSwap } from '@/lib/mocks/externalApis';
import { ApiResponse, FundingRate } from '@/lib/types/market-data';

const CACHE_TTL = 60; // 60 seconds
const RATE_LIMIT_CONFIG = {
  windowMs: 60000, // 1 minute
  maxRequests: 60,
};

async function handleRequest(req: NextRequest): Promise<NextResponse> {
  try {
    const cacheKey = 'funding-rates:all';

    // Try to get from cache
    await redisCache.connect();
    const cached = await redisCache.get<FundingRate[]>(cacheKey);

    if (cached) {
      const response: ApiResponse<FundingRate[]> = {
        success: true,
        data: cached,
        timestamp: Date.now(),
      };
      return NextResponse.json(response);
    }

    // Fetch fresh data
    const fundingRates = await fetchFundingRatesFromPancakeSwap();

    // Cache the result
    await redisCache.set(cacheKey, fundingRates, CACHE_TTL);

    const response: ApiResponse<FundingRate[]> = {
      success: true,
      data: fundingRates,
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching funding rates:', error);
    const response: ApiResponse<FundingRate[]> = {
      success: false,
      error: 'Failed to fetch funding rate data',
      timestamp: Date.now(),
    };
    return NextResponse.json(response, { status: 500 });
  }
}

const rateLimitedHandler = createRateLimiter(RATE_LIMIT_CONFIG)(handleRequest);

export async function GET(req: NextRequest) {
  return rateLimitedHandler(req);
}
