import { NextRequest, NextResponse } from 'next/server';
import { RateLimitConfig, RateLimitInfo } from '@/lib/types/market-data';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export function createRateLimiter(config: RateLimitConfig) {
  return function rateLimit(
    handler: (req: NextRequest) => Promise<NextResponse>
  ) {
    return async function (req: NextRequest): Promise<NextResponse> {
      const identifier = getIdentifier(req);
      const now = Date.now();

      // Clean up expired entries
      if (store[identifier] && store[identifier].resetTime < now) {
        delete store[identifier];
      }

      // Initialize or get current rate limit data
      if (!store[identifier]) {
        store[identifier] = {
          count: 0,
          resetTime: now + config.windowMs,
        };
      }

      const rateLimitData = store[identifier];
      rateLimitData.count++;

      // Check if limit exceeded
      if (rateLimitData.count > config.maxRequests) {
        const rateLimitInfo: RateLimitInfo = {
          limit: config.maxRequests,
          remaining: 0,
          reset: rateLimitData.resetTime,
        };

        return NextResponse.json(
          {
            success: false,
            error: 'Rate limit exceeded',
            timestamp: now,
            rateLimit: rateLimitInfo,
          },
          {
            status: 429,
            headers: getRateLimitHeaders(rateLimitInfo),
          }
        );
      }

      // Call the handler
      const response = await handler(req);

      // Add rate limit headers to response
      const rateLimitInfo: RateLimitInfo = {
        limit: config.maxRequests,
        remaining: Math.max(0, config.maxRequests - rateLimitData.count),
        reset: rateLimitData.resetTime,
      };

      const headers = getRateLimitHeaders(rateLimitInfo);
      Object.entries(headers).forEach(([key, value]) => {
        response.headers.set(key, value);
      });

      return response;
    };
  };
}

function getIdentifier(req: NextRequest): string {
  // Use IP address as identifier (in production, consider using API keys)
  const forwarded = req.headers.get('x-forwarded-for');
  const ip = forwarded ? forwarded.split(',')[0] : req.ip || 'unknown';
  return ip;
}

function getRateLimitHeaders(info: RateLimitInfo): Record<string, string> {
  return {
    'X-RateLimit-Limit': info.limit.toString(),
    'X-RateLimit-Remaining': info.remaining.toString(),
    'X-RateLimit-Reset': new Date(info.reset).toISOString(),
  };
}

// Cleanup old entries periodically
setInterval(() => {
  const now = Date.now();
  Object.keys(store).forEach((key) => {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  });
}, 60000); // Clean up every minute
