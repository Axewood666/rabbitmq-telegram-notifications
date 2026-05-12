export const EXCHANGES = {
  NOTIFICATIONS: 'notifications.exchange',
  NOTIFICATIONS_RETRY: 'notifications.retry.exchange',
  NOTIFICATIONS_DLX: 'notifications.dlx',
} as const;

export const QUEUES = {
  NOTIFICATIONS: 'notifications.queue',
  NOTIFICATIONS_RETRY: 'notifications.retry.queue',
  NOTIFICATIONS_DLQ: 'notifications.dlq',
} as const;

export const ROUTING_KEYS = {
  NOTIFICATION_SEND: 'notification.send',
} as const;

export const RABBITMQ_EXCHANGES_CONFIG = [
  { name: EXCHANGES.NOTIFICATIONS, type: 'direct' },
  { name: EXCHANGES.NOTIFICATIONS_RETRY, type: 'direct' },
  { name: EXCHANGES.NOTIFICATIONS_DLX, type: 'direct' },
];
