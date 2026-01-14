import { NextRequest, NextResponse } from 'next/server';
import { createRateLimiter } from '@/lib/middleware/rateLimit';
import { redisCache } from '@/lib/cache/redis';
import { fetchLiquidityFromDEX } from '@/lib/mocks/externalApis';
import { ApiResponse, LiquidityPool } from '@/lib/types/market-data';

const CACHE_TTL = 60; // 60 seconds
const RATE_LIMIT_CONFIG = {
  windowMs: 60000, // 1 minute
  maxRequests: 60,
};

async function handleRequest(req: NextRequest): Promise<NextResponse> {
  try {
    const cacheKey = 'liquidity:all';

    // Try to get from cache
    await redisCache.connect();
    const cached = await redisCache.get<LiquidityPool[]>(cacheKey);

    if (cached) {
      const response: ApiResponse<LiquidityPool[]> = {
        success: true,
        data: cached,
        timestamp: Date.now(),
      };
      return NextResponse.json(response);
    }

    // Fetch fresh data
    const liquidityPools = await fetchLiquidityFromDEX();

    // Cache the result
    await redisCache.set(cacheKey, liquidityPools, CACHE_TTL);

    const response: ApiResponse<LiquidityPool[]> = {
      success: true,
      data: liquidityPools,
      timestamp: Date.now(),
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Error fetching liquidity data:', error);
    const response: ApiResponse<LiquidityPool[]> = {
      success: false,
      error: 'Failed to fetch liquidity data',
      timestamp: Date.now(),
    };
    return NextResponse.json(response, { status: 500 });
  }
}

const rateLimitedHandler = createRateLimiter(RATE_LIMIT_CONFIG)(handleRequest);

export async function GET(req: NextRequest) {
  return rateLimitedHandler(req);
}
