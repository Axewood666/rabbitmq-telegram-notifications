import { Injectable, Logger } from '@nestjs/common';
import {
  AmqpConnection,
  Nack,
  RabbitSubscribe,
} from '@golevelup/nestjs-rabbitmq';
import { ConfigService } from '@nestjs/config';
import { ConsumeMessage } from 'amqplib';
import {
  NotificationMessage,
  EXCHANGES,
  QUEUES,
  ROUTING_KEYS,
} from '@app/common';
import { ProcessNotificationUseCase } from '../../application/use-cases/process-notification.use-case';
import { TransientError } from '../../domain/errors/transient.error';
import { PermanentError } from '../../domain/errors/permanent.error';

@Injectable()
export class NotificationConsumer {
  private readonly logger = new Logger(NotificationConsumer.name);
  private readonly maxRetries: number;

  constructor(
    private readonly processNotification: ProcessNotificationUseCase,
    private readonly amqpConnection: AmqpConnection,
    private readonly configService: ConfigService,
  ) {
    this.maxRetries = configService.get<number>('MAX_RETRY_COUNT', 3);
  }

  @RabbitSubscribe({
    exchange: EXCHANGES.NOTIFICATIONS,
    routingKey: ROUTING_KEYS.NOTIFICATION_SEND,
    queue: QUEUES.NOTIFICATIONS,
    queueOptions: {
      durable: true,
      deadLetterExchange: EXCHANGES.NOTIFICATIONS_DLX,
      deadLetterRoutingKey: ROUTING_KEYS.NOTIFICATION_SEND,
    },
    createQueueIfNotExists: true,
  })
  async onNotification(
    message: NotificationMessage,
    rawMessage: ConsumeMessage,
  ): Promise<Nack | undefined> {
    const messageId = rawMessage.properties.messageId ?? message.id;
    const retryCount = this.getRetryCount(rawMessage);

    this.logger.log(
      `Received notification id=${messageId} attempt=${retryCount + 1}`,
    );

    try {
      await this.processNotification.execute(message);
      return undefined;
    } catch (error) {
      if (error instanceof PermanentError) {
        this.logger.error(
          `Permanent error for id=${messageId}, routing to DLQ: ${error.message}`,
        );
        return new Nack(false);
      }

      if (error instanceof TransientError) {
        if (retryCount < this.maxRetries) {
          this.logger.warn(
            `Transient error for id=${messageId} (attempt ${retryCount + 1}/${this.maxRetries + 1}), scheduling retry: ${error.message}`,
          );
          await this.republishToRetry(message, rawMessage, retryCount + 1);
          return undefined;
        }

        this.logger.error(
          `Max retries (${this.maxRetries}) exhausted for id=${messageId}, routing to DLQ: ${error.message}`,
        );
        return new Nack(false);
      }

      this.logger.error(
        `Unexpected error for id=${messageId}, routing to DLQ: ${(error as Error).message}`,
      );
      return new Nack(false);
    }
  }

  private getRetryCount(rawMessage: ConsumeMessage): number {
    return (rawMessage.properties.headers?.['x-retry-count'] as number) ?? 0;
  }

  private async republishToRetry(
    message: NotificationMessage,
    rawMessage: ConsumeMessage,
    retryCount: number,
  ): Promise<void> {
    const retryTtlMs = this.configService.get<number>('RETRY_TTL_MS', 5_000);

    await this.amqpConnection.publish(
      EXCHANGES.NOTIFICATIONS_RETRY,
      ROUTING_KEYS.NOTIFICATION_SEND,
      message,
      {
        messageId: rawMessage.properties.messageId,
        persistent: true,
        contentType: 'application/json',
        expiration: retryTtlMs.toString(),
        headers: {
          ...rawMessage.properties.headers,
          'x-retry-count': retryCount,
        },
      },
    );
  }
}
