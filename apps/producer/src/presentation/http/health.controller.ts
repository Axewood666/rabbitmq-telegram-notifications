import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import {
  HealthCheck,
  HealthCheckService,
  HealthIndicatorResult,
} from '@nestjs/terminus';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly health: HealthCheckService,
    private readonly amqpConnection: AmqpConnection,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Service health check' })
  check() {
    return this.health.check([() => this.rabbitmqHealth()]);
  }

  private rabbitmqHealth(): HealthIndicatorResult {
    const isConnected =
      this.amqpConnection.managedConnection?.isConnected?.() ?? false;
    if (isConnected) {
      return { rabbitmq: { status: 'up' } };
    }
    throw new Error('RabbitMQ connection is not established');
  }
}
