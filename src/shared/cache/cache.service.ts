import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class CacheService implements OnModuleDestroy {
  private readonly logger = new Logger(CacheService.name);
  private readonly client: Redis;
  private readonly ttl: number;
  private readonly enabled: boolean;

  constructor(private readonly config: ConfigService) {
    this.ttl = this.config.get<number>('redis.ttl', 300);
    this.enabled = this.config.get<string>('app.nodeEnv') !== 'test';

    this.client = new Redis({
      host: this.config.get<string>('redis.host'),
      port: this.config.get<number>('redis.port'),
      lazyConnect: true,
      maxRetriesPerRequest: 1,
    });

    if (this.enabled) {
      this.client.connect().catch((err: Error) => {
        this.logger.warn(`Redis unavailable: ${err.message}`);
      });
    }
  }

  async get<T>(key: string): Promise<T | null> {
    if (!this.enabled) return null;
    try {
      const raw = await this.client.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  async set(key: string, value: unknown): Promise<void> {
    if (!this.enabled) return;
    try {
      await this.client.set(key, JSON.stringify(value), 'EX', this.ttl);
    } catch (err) {
      this.logger.warn(`Cache set failed: ${(err as Error).message}`);
    }
  }

  async del(...keys: string[]): Promise<void> {
    if (!this.enabled || keys.length === 0) return;
    try {
      await this.client.del(...keys);
    } catch (err) {
      this.logger.warn(`Cache del failed: ${(err as Error).message}`);
    }
  }

  async invalidateVehicles(): Promise<void> {
    if (!this.enabled) return;
    try {
      const keys = await this.client.keys('vehicle:*');
      const listKey = 'vehicles:list';
      const all = [listKey, ...keys];
      if (all.length > 0) await this.client.del(...all);
    } catch (err) {
      this.logger.warn(`Cache invalidate failed: ${(err as Error).message}`);
    }
  }

  onModuleDestroy(): void {
    this.client.disconnect();
  }
}
