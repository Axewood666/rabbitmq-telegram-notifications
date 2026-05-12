import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { ProcessNotificationUseCase } from './process-notification.use-case';
import {
  IdempotencyStorePort,
  IDEMPOTENCY_STORE_PORT,
} from '../../domain/ports/idempotency-store.port';
import {
  TelegramSenderPort,
  TELEGRAM_SENDER_PORT,
} from '../../domain/ports/telegram-sender.port';
import { TransientError } from '../../domain/errors/transient.error';
import { PermanentError } from '../../domain/errors/permanent.error';
import { NotificationMessage } from '@app/common';

const makeMessage = (
  override: Partial<NotificationMessage> = {},
): NotificationMessage => ({
  id: 'test-uuid',
  chatId: '123',
  text: 'Hello',
  occurredAt: new Date().toISOString(),
  ...override,
});

describe('ProcessNotificationUseCase', () => {
  let useCase: ProcessNotificationUseCase;
  let idempotencyStore: jest.Mocked<IdempotencyStorePort>;
  let telegramSender: jest.Mocked<TelegramSenderPort>;

  beforeEach(async () => {
    idempotencyStore = {
      has: jest.fn<IdempotencyStorePort['has']>().mockReturnValue(false),
      add: jest.fn<IdempotencyStorePort['add']>(),
    };
    telegramSender = {
      send: jest.fn<TelegramSenderPort['send']>().mockResolvedValue(undefined),
    };

    const module = await Test.createTestingModule({
      providers: [
        ProcessNotificationUseCase,
        { provide: IDEMPOTENCY_STORE_PORT, useValue: idempotencyStore },
        { provide: TELEGRAM_SENDER_PORT, useValue: telegramSender },
      ],
    }).compile();

    useCase = module.get(ProcessNotificationUseCase);
  });

  it('should send telegram message and mark as processed', async () => {
    const message = makeMessage();
    await useCase.execute(message);

    expect(telegramSender.send).toHaveBeenCalledWith(
      message.chatId,
      message.text,
    );
    expect(idempotencyStore.add).toHaveBeenCalledWith(message.id);
  });

  it('should skip duplicate messages', async () => {
    idempotencyStore.has.mockReturnValue(true);
    const message = makeMessage();
    await useCase.execute(message);

    expect(telegramSender.send).not.toHaveBeenCalled();
    expect(idempotencyStore.add).not.toHaveBeenCalled();
  });

  it('should propagate TransientError from telegram sender', async () => {
    telegramSender.send.mockRejectedValueOnce(new TransientError('Timeout'));
    await expect(useCase.execute(makeMessage())).rejects.toBeInstanceOf(
      TransientError,
    );
    expect(idempotencyStore.add).not.toHaveBeenCalled();
  });

  it('should propagate PermanentError from telegram sender', async () => {
    telegramSender.send.mockRejectedValueOnce(
      new PermanentError('Bad chat id'),
    );
    await expect(useCase.execute(makeMessage())).rejects.toBeInstanceOf(
      PermanentError,
    );
    expect(idempotencyStore.add).not.toHaveBeenCalled();
  });
});
