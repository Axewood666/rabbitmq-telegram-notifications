import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TerminusModule } from '@nestjs/terminus';
import * as Joi from 'joi';
import { baseEnvValidationSchema, AppLoggerModule } from '@app/common';
import { ConsumerRabbitMQModule } from './infrastructure/rabbitmq/rabbitmq.module';
import { NotificationConsumer } from './infrastructure/rabbitmq/notification.consumer';
import { TelegramModule } from './infrastructure/telegram/telegram.module';
import { InMemoryIdempotencyStore } from './infrastructure/idempotency/in-memory-idempotency.store';
import { ProcessNotificationUseCase } from './application/use-cases/process-notification.use-case';
import { IDEMPOTENCY_STORE_PORT } from './domain/ports/idempotency-store.port';
import { HealthController } from './presentation/http/health.controller';

const consumerEnvSchema = baseEnvValidationSchema.append({
  HTTP_PORT: Joi.number().default(3001),
  TELEGRAM_BOT_TOKEN: Joi.string().required(),
  TELEGRAM_API_BASE_URL: Joi.string().uri().default('https://api.telegram.org'),
  MAX_RETRY_COUNT: Joi.number().default(3),
  RETRY_TTL_MS: Joi.number().default(5_000),
  IDEMPOTENCY_TTL_MS: Joi.number().default(3_600_000),
  PREFETCH_COUNT: Joi.number().default(10),
});

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: consumerEnvSchema,
    }),
    AppLoggerModule,
    ConsumerRabbitMQModule,
    TelegramModule,
    TerminusModule,
  ],
  controllers: [HealthController],
  providers: [
    InMemoryIdempotencyStore,
    { provide: IDEMPOTENCY_STORE_PORT, useExisting: InMemoryIdempotencyStore },
    ProcessNotificationUseCase,
    NotificationConsumer,
  ],
})
export class AppModule {}
