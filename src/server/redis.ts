import { Redis } from 'ioredis';
import dotenv from 'dotenv';
dotenv.config();

// Fallback in-memory implementation if REDIS_URL is not provided (for sandbox/development)
class MemoryRedis {
  private store = new Map<string, { value: string, expiresAt: number }>();
  
  async get(key: string) {
    const item = this.store.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }
  
  async set(key: string, value: string, mode?: string, duration?: number) {
    let expiresAt = Infinity;
    if (mode === 'EX' && duration) {
      expiresAt = Date.now() + duration * 1000;
    }
    this.store.set(key, { value, expiresAt });
    return 'OK';
  }
  
  async del(key: string) {
    this.store.delete(key);
    return 1;
  }
  
  async keys(pattern: string) {
    const prefix = pattern.replace('*', '');
    const result: string[] = [];
    for (const [k, v] of this.store.entries()) {
      if (k.startsWith(prefix)) {
        if (Date.now() <= v.expiresAt) {
          result.push(k);
        } else {
          this.store.delete(k); // Clean up expired keys while we are at it
        }
      }
    }
    return result;
  }
}

export const redis = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL) 
  : (new MemoryRedis() as any as Redis);

if (process.env.REDIS_URL) {
  redis.on('error', (err) => {
    console.error('Redis connection error:', err.message);
  });
}
