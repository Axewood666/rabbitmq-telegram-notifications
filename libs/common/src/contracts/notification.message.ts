export interface NotificationMessage {
  id: string;
  chatId: string | number;
  text: string;
  metadata?: Record<string, unknown>;
  occurredAt: string;
}
