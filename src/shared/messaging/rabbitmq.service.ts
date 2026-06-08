import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as amqp from 'amqplib';

@Injectable()
export class RabbitMqService implements OnModuleInit {
  private readonly logger = new Logger(RabbitMqService.name);
  private channel: amqp.Channel | null = null;
  private readonly enabled: boolean;

  constructor(private readonly config: ConfigService) {
    const url = this.config.get<string>('rabbitmq.url');
    this.enabled =
      Boolean(url) && this.config.get<string>('app.nodeEnv') !== 'test';
  }

  async onModuleInit(): Promise<void> {
    if (!this.enabled) return;
    try {
      const url = this.config.get<string>('rabbitmq.url', '');
      const conn = await amqp.connect(url);
      this.channel = await conn.createChannel();
      await this.channel.assertExchange('fleet.events', 'topic', {
        durable: true,
      });
    } catch (err) {
      this.logger.warn(`RabbitMQ unavailable: ${(err as Error).message}`);
      this.channel = null;
    }
  }

  async publishVehicleEvent(
    event: 'vehicle.created' | 'vehicle.updated' | 'vehicle.deleted',
    vehicleId: string,
  ): Promise<void> {
    if (!this.channel) return;
    const payload = {
      event,
      vehicleId,
      timestamp: new Date().toISOString(),
    };
    try {
      this.channel.publish(
        'fleet.events',
        event,
        Buffer.from(JSON.stringify(payload)),
        { persistent: true },
      );
    } catch (err) {
      this.logger.warn(`Publish failed: ${(err as Error).message}`);
    }
  }
}
