import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { PublishNotificationUseCase } from './publish-notification.use-case';
import {
  NotificationPublisherPort,
  NOTIFICATION_PUBLISHER_PORT,
} from '../../domain/ports/notification-publisher.port';

describe('PublishNotificationUseCase', () => {
  let useCase: PublishNotificationUseCase;
  let publisher: jest.Mocked<NotificationPublisherPort>;

  beforeEach(async () => {
    publisher = {
      publish: jest
        .fn<NotificationPublisherPort['publish']>()
        .mockResolvedValue(undefined),
    };

    const module = await Test.createTestingModule({
      providers: [
        PublishNotificationUseCase,
        { provide: NOTIFICATION_PUBLISHER_PORT, useValue: publisher },
      ],
    }).compile();

    useCase = module.get(PublishNotificationUseCase);
  });

  it('should return accepted status with a UUID', async () => {
    const result = await useCase.execute({
      chatId: '123',
      text: 'Test notification',
    });

    expect(result.status).toBe('accepted');
    expect(result.id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    );
  });

  it('should call publisher with the event', async () => {
    await useCase.execute({
      chatId: 42,
      text: 'Hello',
      metadata: { key: 'value' },
    });

    expect(publisher.publish).toHaveBeenCalledTimes(1);
    const event = publisher.publish.mock.calls[0][0];
    expect(event.chatId).toBe(42);
    expect(event.text).toBe('Hello');
    expect(event.metadata).toEqual({ key: 'value' });
  });

  it('should propagate publisher errors', async () => {
    publisher.publish.mockRejectedValueOnce(new Error('Broker down'));

    await expect(
      useCase.execute({ chatId: '123', text: 'test' }),
    ).rejects.toThrow('Broker down');
  });
});
