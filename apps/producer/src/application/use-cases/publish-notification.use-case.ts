import { Inject, Injectable, Logger } from '@nestjs/common';
import { SendNotificationDto } from '../dto/send-notification.dto';
import { NotificationEvent } from '../../domain/entities/notification-event';
import {
  NotificationPublisherPort,
  NOTIFICATION_PUBLISHER_PORT,
} from '../../domain/ports/notification-publisher.port';

export interface PublishResult {
  id: string;
  status: 'accepted';
}

@Injectable()
export class PublishNotificationUseCase {
  private readonly logger = new Logger(PublishNotificationUseCase.name);

  constructor(
    @Inject(NOTIFICATION_PUBLISHER_PORT)
    private readonly publisher: NotificationPublisherPort,
  ) {}

  async execute(dto: SendNotificationDto): Promise<PublishResult> {
    const event = NotificationEvent.create({
      chatId: dto.chatId,
      text: dto.text,
      metadata: dto.metadata,
    });

    this.logger.log(
      `Publishing notification id=${event.id} chatId=${event.chatId}`,
    );

    await this.publisher.publish(event);

    this.logger.log(`Notification accepted id=${event.id}`);

    return { id: event.id, status: 'accepted' };
  }
}
