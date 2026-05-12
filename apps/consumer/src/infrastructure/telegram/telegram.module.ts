import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { TelegramAdapter } from './telegram.adapter';
import { TELEGRAM_SENDER_PORT } from '../../domain/ports/telegram-sender.port';

@Module({
  imports: [HttpModule],
  providers: [
    TelegramAdapter,
    { provide: TELEGRAM_SENDER_PORT, useExisting: TelegramAdapter },
  ],
  exports: [TELEGRAM_SENDER_PORT],
})
export class TelegramModule {}
