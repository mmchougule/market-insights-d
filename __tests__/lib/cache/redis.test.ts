import { redisCache } from '@/lib/cache/redis';

jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn(),
    get: jest.fn((key) => Promise.resolve(JSON.stringify({ test: 'data' }))),
    set: jest.fn(),
    setEx: jest.fn(),
    del: jest.fn(),
    quit: jest.fn(),
    on: jest.fn(),
  })),
}));

describe('RedisCache', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should connect to Redis', async () => {
    await redisCache.connect();
    expect(redisCache.isConnected()).toBe(true);
  });

  it('should get data from cache', async () => {
    await redisCache.connect();
    const data = await redisCache.get('test-key');
    expect(data).toBeDefined();
  });

  it('should set data in cache', async () => {
    await redisCache.connect();
    const result = await redisCache.set('test-key', { test: 'value' }, 60);
    expect(result).toBe(true);
  });

  it('should delete data from cache', async () => {
    await redisCache.connect();
    const result = await redisCache.del('test-key');
    expect(result).toBe(true);
  });
});
