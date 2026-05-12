import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { TelegramSenderPort } from '../../domain/ports/telegram-sender.port';
import { TransientError } from '../../domain/errors/transient.error';
import { PermanentError } from '../../domain/errors/permanent.error';

@Injectable()
export class TelegramAdapter implements TelegramSenderPort {
  private readonly logger = new Logger(TelegramAdapter.name);
  private readonly baseUrl: string;
  private readonly token: string;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    this.token = configService.getOrThrow<string>('TELEGRAM_BOT_TOKEN');
    const apiBase = configService.get<string>(
      'TELEGRAM_API_BASE_URL',
      'https://api.telegram.org',
    );
    this.baseUrl = `${apiBase}/bot${this.token}`;
  }

  async send(chatId: string | number, text: string): Promise<void> {
    const start = Date.now();

    try {
      await firstValueFrom(
        this.httpService.post(
          `${this.baseUrl}/sendMessage`,
          {
            chat_id: chatId,
            text,
            parse_mode: 'HTML',
            disable_web_page_preview: true,
          },
          { timeout: 10_000 },
        ),
      );

      this.logger.log(
        `Telegram message sent chatId=${chatId} durationMs=${Date.now() - start}`,
      );
    } catch (error) {
      const axiosError = error as AxiosError;
      const status = axiosError.response?.status;
      const detail =
        (axiosError.response?.data as any)?.description ?? axiosError.message;

      this.logger.error(
        `Telegram API error chatId=${chatId} status=${status ?? 'network'} detail="${detail}"`,
      );

      if (status !== undefined && [400, 401, 403, 404].includes(status)) {
        throw new PermanentError(
          `Telegram rejected message: ${detail}`,
          axiosError,
        );
      }

      throw new TransientError(
        `Telegram request failed (status=${status ?? 'network'}): ${detail}`,
        axiosError,
      );
    }
  }
}
