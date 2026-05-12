import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { RABBITMQ_EXCHANGES_CONFIG } from '@app/common';
import { RabbitMQPublisherAdapter } from './rabbitmq-publisher.adapter';
import { NOTIFICATION_PUBLISHER_PORT } from '../../domain/ports/notification-publisher.port';

@Module({
  imports: [
    RabbitMQModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: configService.getOrThrow<string>('RABBITMQ_URI'),
        exchanges: RABBITMQ_EXCHANGES_CONFIG,
        connectionInitOptions: { wait: true, timeout: 30_000 },
        defaultPublishOptions: { persistent: true },
      }),
    }),
  ],
  providers: [
    RabbitMQPublisherAdapter,
    {
      provide: NOTIFICATION_PUBLISHER_PORT,
      useExisting: RabbitMQPublisherAdapter,
    },
  ],
  exports: [NOTIFICATION_PUBLISHER_PORT, RabbitMQModule],
})
export class ProducerRabbitMQModule {}
