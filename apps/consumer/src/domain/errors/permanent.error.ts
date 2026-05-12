export class PermanentError extends Error {
  readonly cause?: Error;

  constructor(message: string, cause?: Error) {
    super(message);
    this.name = 'PermanentError';
    this.cause = cause;
  }
}
