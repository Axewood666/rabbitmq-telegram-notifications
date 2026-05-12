import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { InMemoryIdempotencyStore } from './in-memory-idempotency.store';

describe('InMemoryIdempotencyStore', () => {
  let store: InMemoryIdempotencyStore;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        InMemoryIdempotencyStore,
        {
          provide: ConfigService,
          useValue: { get: jest.fn().mockReturnValue(3_600_000) },
        },
      ],
    }).compile();

    store = module.get(InMemoryIdempotencyStore);
  });

  it('should return false for an unseen id', () => {
    expect(store.has('unknown-id')).toBe(false);
  });

  it('should return true after adding an id', () => {
    store.add('msg-001');
    expect(store.has('msg-001')).toBe(true);
  });

  it('should not affect other ids', () => {
    store.add('msg-001');
    expect(store.has('msg-002')).toBe(false);
  });

  it('should handle multiple adds and lookups', () => {
    const ids = ['a', 'b', 'c'];
    ids.forEach((id) => store.add(id));
    ids.forEach((id) => expect(store.has(id)).toBe(true));
    expect(store.has('d')).toBe(false);
  });
});
