export const TELEGRAM_SENDER_PORT = Symbol('TELEGRAM_SENDER_PORT');

export interface TelegramSenderPort {
  send(chatId: string | number, text: string): Promise<void>;
}
