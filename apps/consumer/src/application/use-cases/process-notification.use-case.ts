import { Inject, Injectable, Logger } from '@nestjs/common';
import { NotificationMessage } from '@app/common';
import {
  IdempotencyStorePort,
  IDEMPOTENCY_STORE_PORT,
} from '../../domain/ports/idempotency-store.port';
import {
  TelegramSenderPort,
  TELEGRAM_SENDER_PORT,
} from '../../domain/ports/telegram-sender.port';

@Injectable()
export class ProcessNotificationUseCase {
  private readonly logger = new Logger(ProcessNotificationUseCase.name);

  constructor(
    @Inject(IDEMPOTENCY_STORE_PORT)
    private readonly idempotencyStore: IdempotencyStorePort,
    @Inject(TELEGRAM_SENDER_PORT)
    private readonly telegramSender: TelegramSenderPort,
  ) {}

  async execute(message: NotificationMessage): Promise<void> {
    if (this.idempotencyStore.has(message.id)) {
      this.logger.warn(`Duplicate message skipped id=${message.id}`);
      return;
    }

    await this.telegramSender.send(message.chatId, message.text);

    this.idempotencyStore.add(message.id);

    this.logger.log(
      `Notification processed successfully id=${message.id} chatId=${message.chatId}`,
    );
  }
}
