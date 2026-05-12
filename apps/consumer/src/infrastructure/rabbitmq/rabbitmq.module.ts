import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import {
  RABBITMQ_EXCHANGES_CONFIG,
  QUEUES,
  ROUTING_KEYS,
  EXCHANGES,
} from '@app/common';
const RETRY_QUEUE_CONFIG = {
  name: QUEUES.NOTIFICATIONS_RETRY,
  createQueueIfNotExists: true,
  options: {
    durable: true,
    deadLetterExchange: EXCHANGES.NOTIFICATIONS,
    deadLetterRoutingKey: ROUTING_KEYS.NOTIFICATION_SEND,
  },
  exchange: EXCHANGES.NOTIFICATIONS_RETRY,
  routingKey: ROUTING_KEYS.NOTIFICATION_SEND,
};

const DLQ_CONFIG = {
  name: QUEUES.NOTIFICATIONS_DLQ,
  createQueueIfNotExists: true,
  options: { durable: true },
  exchange: EXCHANGES.NOTIFICATIONS_DLX,
  routingKey: ROUTING_KEYS.NOTIFICATION_SEND,
};

@Module({
  imports: [
    RabbitMQModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('RABBITMQ_URI'),
        exchanges: RABBITMQ_EXCHANGES_CONFIG,
        queues: [RETRY_QUEUE_CONFIG, DLQ_CONFIG],
        prefetchCount: configService.get<number>('PREFETCH_COUNT', 10),
        connectionInitOptions: { wait: true, timeout: 30_000 },
      }),
    }),
  ],
  exports: [RabbitMQModule],
})
export class ConsumerRabbitMQModule {}
