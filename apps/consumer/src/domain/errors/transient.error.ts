export class TransientError extends Error {
  readonly cause?: Error;

  constructor(message: string, cause?: Error) {
    super(message);
    this.name = 'TransientError';
    this.cause = cause;
  }
}
