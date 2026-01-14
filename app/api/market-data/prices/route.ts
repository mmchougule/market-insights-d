import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/middleware/rateLimit';
import { redisCache } from '@/lib/cache/redis';
import { fetchPricesFromAster } from '@/lib/mocks/externalApis';
import { ApiResponse, TokenPrice } from '@/lib/types/market-data';

const CACHE_TTL = 30; // 30 seconds
const RATE_LIMIT_CONFIG = {
  windowMs: 60000, // 1 minute
  maxRequests: 100,
};

async function handleRequest(req: NextRequest): Promise<NextResponse> {
  try {
    const { searchParams } = new URL(req.url);
    const tokensParam = searchParams.get('tokens');
    const tokenAddresses = tokensParam ? tokensParam.split(',') : undefined;

    // Create cache key
    const cacheKey = `prices:${tokenAddresses?.join(',') || 'all'}`;

    // Try to get from cache
    await redisCache.connect();
    const cached = await redisCache.get<TokenPrice[]>(cacheKey);

    if (cached) {
      const response: ApiResponse<TokenPrice[]> = {
        success: true,
        data: cached,
        timestamp: Date.now(),
      };
      return NextResponse.json(response);
    }

    // Fetch fresh data
    const prices = await fetchPricesFromAster(tokenAddresses);

    // Cache the result
    await redisCache.set(cacheKey, prices, CACHE_TTL);

    const response: ApiResponse<TokenPrice[]> = {
      success: true,
      data: prices,
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching prices:', error);
    const response: ApiResponse<TokenPrice[]> = {
      success: false,
      error: 'Failed to fetch price data',
      timestamp: Date.now(),
    };
    return NextResponse.json(response, { status: 500 });
  }
}

const rateLimitedHandler = createRateLimiter(RATE_LIMIT_CONFIG)(handleRequest);

export async function GET(req: NextRequest) {
  return rateLimitedHandler(req);
}
