import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LRUCache } from 'lru-cache';
import { IdempotencyStorePort } from '../../domain/ports/idempotency-store.port';

@Injectable()
export class InMemoryIdempotencyStore implements IdempotencyStorePort {
  private readonly cache: LRUCache<string, boolean>;

  constructor(private readonly configService: ConfigService) {
    const ttl = configService.get<number>('IDEMPOTENCY_TTL_MS', 3_600_000);
    this.cache = new LRUCache<string, boolean>({ max: 100_000, ttl });
  }

  has(id: string): boolean {
    return this.cache.has(id);
  }

  add(id: string): void {
    this.cache.set(id, true);
  }
}
