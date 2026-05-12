import { NotificationEvent } from '../entities/notification-event';

export const NOTIFICATION_PUBLISHER_PORT = Symbol(
  'NOTIFICATION_PUBLISHER_PORT',
);

export interface NotificationPublisherPort {
  publish(event: NotificationEvent): Promise<void>;
}
