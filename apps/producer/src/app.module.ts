import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import * as Joi from 'joi';
import { baseEnvValidationSchema, AppLoggerModule } from '@app/common';
import { ProducerRabbitMQModule } from './infrastructure/rabbitmq/rabbitmq.module';
import { PublishNotificationUseCase } from './application/use-cases/publish-notification.use-case';
import { NotificationsController } from './presentation/http/notifications.controller';
import { HealthController } from './presentation/http/health.controller';

const producerEnvSchema = baseEnvValidationSchema.append({
  HTTP_PORT: Joi.number().default(3000),
  PUBLISH_RETRY_ATTEMPTS: Joi.number().default(3),
  PUBLISH_RETRY_BACKOFF_MS: Joi.number().default(200),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: producerEnvSchema,
    }),
    AppLoggerModule,
    ProducerRabbitMQModule,
    TerminusModule,
  ],
  controllers: [NotificationsController, HealthController],
  providers: [PublishNotificationUseCase],
})
export class AppModule {}
