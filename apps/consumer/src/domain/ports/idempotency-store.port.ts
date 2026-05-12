export const IDEMPOTENCY_STORE_PORT = Symbol('IDEMPOTENCY_STORE_PORT');

export interface IdempotencyStorePort {
  has(id: string): boolean;
  add(id: string): void;
}
