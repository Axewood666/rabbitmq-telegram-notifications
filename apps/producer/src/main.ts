import { NestFactory } from '@nestjs/core';
import { Logger } from 'nestjs-pino';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });

  app.useLogger(app.get(Logger));
  app.setGlobalPrefix('api/v1', { exclude: ['health'] });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Notification Producer API')
    .setDescription(
      'Publishes notification events to RabbitMQ for async Telegram delivery',
    )
    .setVersion('1.0')
    .addTag('notifications')
    .addTag('health')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.HTTP_PORT ?? 3000;
  await app.listen(port);
  app.get(Logger).log(`Producer started on port ${port}`, 'Bootstrap');
}

bootstrap();
