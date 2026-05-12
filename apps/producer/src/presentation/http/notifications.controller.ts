import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { SendNotificationDto } from '../../application/dto/send-notification.dto';
import { PublishNotificationUseCase } from '../../application/use-cases/publish-notification.use-case';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(
    private readonly publishNotification: PublishNotificationUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @ApiOperation({
    summary: 'Submit a notification for async delivery via Telegram',
  })
  @ApiResponse({
    status: 202,
    description: 'Notification accepted and queued for delivery',
    schema: {
      example: {
        id: '550e8400-e29b-41d4-a716-446655440000',
        status: 'accepted',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Invalid request body' })
  @ApiResponse({ status: 503, description: 'Message broker unavailable' })
  async send(@Body() dto: SendNotificationDto) {
    return this.publishNotification.execute(dto);
  }
}
