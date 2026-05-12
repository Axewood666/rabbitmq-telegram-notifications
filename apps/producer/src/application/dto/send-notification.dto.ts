import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
  IsOptional,
} from 'class-validator';

export class SendNotificationDto {
  @ApiProperty({
    description: 'Telegram chat ID (user, group, or channel)',
    example: '123456789',
  })
  @IsNotEmpty()
  chatId: string | number;

  @ApiProperty({
    description: 'Message text to send',
    minLength: 1,
    maxLength: 4096,
    example: 'Hello from notification service!',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(1)
  @MaxLength(4096)
  text: string;

  @ApiPropertyOptional({
    description: 'Optional arbitrary metadata attached to the event',
    example: { source: 'order-service', orderId: 'ord-001' },
  })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
