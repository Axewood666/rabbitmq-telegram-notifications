import { v4 as uuidv4 } from 'uuid';

interface NotificationEventProps {
  chatId: string | number;
  text: string;
  metadata?: Record<string, unknown>;
}

export class NotificationEvent {
  readonly id: string;
  readonly chatId: string | number;
  readonly text: string;
  readonly metadata?: Record<string, unknown>;
  readonly occurredAt: string;

  private constructor(props: NotificationEventProps) {
    this.id = uuidv4();
    this.chatId = props.chatId;
    this.text = props.text;
    this.metadata = props.metadata;
    this.occurredAt = new Date().toISOString();
  }

  static create(props: NotificationEventProps): NotificationEvent {
    return new NotificationEvent(props);
  }
}
