import { Redis } from '@upstash/redis';
import { env } from '../env.js';

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
}

export interface RateLimiter {
  check(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult>;
}

let cachedRedis: Redis | null = null;

function getRedisClient(): Redis | null {
  if (!env.upstashUrl || !env.upstashToken) return null;
  if (!cachedRedis) {
    cachedRedis = new Redis({
      url: env.upstashUrl,
      token: env.upstashToken
    });
  }
  return cachedRedis;
}

/**
 * In-memory fixed-window limiter used ONLY when Upstash Redis env vars are unset
 * (local development and automated smoke tests).
 */
export function createMemoryRateLimiter(): RateLimiter {
  const buckets = new Map<string, { count: number; resetAt: number }>();

  return {
    async check(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
      const now = Date.now();
      const windowMs = windowSeconds * 1000;
      const existing = buckets.get(key);

      if (!existing || existing.resetAt <= now) {
        const entry = { count: 1, resetAt: now + windowMs };
        buckets.set(key, entry);
        return {
          allowed: true,
          limit,
          remaining: Math.max(0, limit - 1),
          resetAt: entry.resetAt
        };
      }

      existing.count += 1;
      const allowed = existing.count <= limit;
      return {
        allowed,
        limit,
        remaining: Math.max(0, limit - existing.count),
        resetAt: existing.resetAt
      };
    }
  };
}

export function createDefaultRateLimiter(): RateLimiter {
  const redis = getRedisClient();
  const fallback = createMemoryRateLimiter();
  if (!redis) return fallback;

  return {
    async check(key: string, limit: number, windowSeconds: number): Promise<RateLimitResult> {
      const bucketKey = `pinoor:rl:${key}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
      try {
        const count = await redis.incr(bucketKey);
        if (count === 1) {
          await redis.expire(bucketKey, windowSeconds + 5);
        }
        const windowMs = windowSeconds * 1000;
        const resetAt = (Math.floor(Date.now() / windowMs) + 1) * windowMs;
        return {
          allowed: count <= limit,
          limit,
          remaining: Math.max(0, limit - count),
          resetAt
        };
      } catch {
        return fallback.check(key, limit, windowSeconds);
      }
    }
  };
}
