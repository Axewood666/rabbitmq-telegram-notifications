import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import { NotificationPublisherPort } from '../../domain/ports/notification-publisher.port';
import { NotificationEvent } from '../../domain/entities/notification-event';
import { EXCHANGES, ROUTING_KEYS } from '@app/common';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

@Injectable()
export class RabbitMQPublisherAdapter implements NotificationPublisherPort {
  private readonly logger = new Logger(RabbitMQPublisherAdapter.name);
  private readonly maxAttempts: number;
  private readonly backoffMs: number;

  constructor(
    private readonly amqpConnection: AmqpConnection,
    private readonly configService: ConfigService,
  ) {
    this.maxAttempts = configService.get<number>('PUBLISH_RETRY_ATTEMPTS', 3);
    this.backoffMs = configService.get<number>('PUBLISH_RETRY_BACKOFF_MS', 200);
  }

  async publish(event: NotificationEvent): Promise<void> {
    const message = {
      id: event.id,
      chatId: event.chatId,
      text: event.text,
      metadata: event.metadata,
      occurredAt: event.occurredAt,
    };

    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= this.maxAttempts; attempt++) {
      try {
        const confirmed = await this.amqpConnection.publish(
          EXCHANGES.NOTIFICATIONS,
          ROUTING_KEYS.NOTIFICATION_SEND,
          message,
          {
            messageId: event.id,
            persistent: true,
            contentType: 'application/json',
            timestamp: Date.now(),
          },
        );

        if (!confirmed) {
          throw new Error('Broker did not confirm message delivery');
        }

        return;
      } catch (error) {
        lastError = error as Error;
        this.logger.warn(
          `Publish attempt ${attempt}/${this.maxAttempts} failed for id=${event.id}: ${lastError.message}`,
        );

        if (attempt < this.maxAttempts) {
          await sleep(this.backoffMs * Math.pow(2, attempt - 1));
        }
      }
    }

    this.logger.error(`All publish attempts exhausted for id=${event.id}`);
    throw new ServiceUnavailableException(
      `Failed to publish notification after ${this.maxAttempts} attempts: ${lastError?.message}`,
    );
  }
}
