import amqp from 'amqplib';
import mailService from '../services/mail.service';
import logger from '../logger';
// import alertService from '../services/alert.service';
// import smsService from '../services/sms.service';
// import { SmsProvider } from '../interfaces/sms.interface';
import { QueueType } from '../interfaces/consumer.interfaces';

class RabbitmqClientConsumer {
  private static instance: RabbitmqClientConsumer;

  private connection: amqp.ChannelModel | null = null;

  private channel: amqp.Channel | null = null;

  private readonly connectionRetryInterval = 1000;

  private readonly maxConnectionRetryInterval = 30000;

  private readonly prefetchCount = 5;

  private readonly messageRetryDelay = 10000;

  private connecting = false;

  private queueHandlers: Record<QueueType, (data: any) => Promise<void>> = {
    [QueueType.MESSAGES]: this.handleNotificationMessages,
  };

  public static getInstance(): RabbitmqClientConsumer {
    if (!RabbitmqClientConsumer.instance) {
      RabbitmqClientConsumer.instance = new RabbitmqClientConsumer();
    }
    return RabbitmqClientConsumer.instance;
  }

  public async init() {
    await this.connectWithRetry();
    this.setupGracefulShutdown();
  }

  private async connectWithRetry() {
    if (this.connecting) return;
    this.connecting = true;

    let backoff = this.connectionRetryInterval;

    while (!this.connection) {
      try {
        logger.debug('[RabbitMQ] Attempting connection...');
        this.connection = await amqp.connect(process.env.RABBITMQ_URL || '');

        this.connection.on('error', (err) => {
          logger.debug('[RabbitMQ] Connection error:', err);
        });

        this.connection.on('close', async () => {
          logger.debug('Connection closed, reconnecting...');
          this.reconnect();
        });

        this.channel = await this.connection.createChannel();
        this.channel.on('error', (err) => {
          logger.debug('[RabbitMQ] Channel error:', err);
        });

        this.channel.on('close', async () => {
          logger.debug('[RabbitMQ] Channel closed, reconnecting...');
          this.reconnect();
        });

        // Set prefetch limit
        await this.channel.prefetch(this.prefetchCount);
        logger.debug(`Connected to RabbitMQ (prefetch: ${this.prefetchCount})`);

        // Register consumers immediately after connection
        await this.registerQueueHandlers();

        this.connecting = false;
        return;
      } catch (error) {
        await this.close();
        logger.debug(`[RabbitMQ] Failed to connect: ${error}, retrying in ${backoff / 1000}s...`);

        await this.delay(backoff);
        backoff = Math.min(backoff * 2, this.maxConnectionRetryInterval);
      }
    }
  }

  private async reconnect() {
    this.connecting = false;

    await this.close();
    await this.connectWithRetry();
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  private async registerQueueHandlers() {
    for (const queueKey of Object.keys(this.queueHandlers) as QueueType[]) {
      const handler = this.queueHandlers[queueKey].bind(this);
      await this.setupQueueWithRetry(queueKey);
      await this.handleQueueMessages(queueKey, handler);
    }
  }

  private async setupQueueWithRetry(queue: string) {
    const retryQueue = `${queue}_retry`;

    // Main queue: re-receives messages from retry queue after TTL
    await this.channel?.assertQueue(queue, {
      durable: true,
    });

    // Retry queue: holds failed messages for delay
    await this.channel?.assertQueue(retryQueue, {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': '',
        'x-dead-letter-routing-key': queue,
        'x-message-ttl': this.messageRetryDelay,
      },
    });
  }

  private async handleQueueMessages(queue: string, handler: (data: any) => Promise<void>) {
    logger.debug(`[RabbitMQ] Starting consumer for queue: ${queue}`);

    this.channel?.consume(
      queue,
      async (msg) => {
        if (!msg) {
          logger.debug(`[RabbitMQ] Null message received on ${queue} (consumer cancelled?)`);
          return;
        }

        try {
          logger.debug(`[RabbitMQ] Received message (${queue}): ${msg.content.toString()}`);
          const data = JSON.parse(msg.content.toString());

          await handler(data);

          this.channel?.ack(msg);
          logger.debug(`[RabbitMQ] Acked message from ${queue}`);
        } catch (error) {
          logger.debug(`[RabbitMQ] Error handling message from ${queue}: ${error}`);

          const retryQueue = `${queue}_retry`;
          this.channel?.sendToQueue(retryQueue, msg.content, {
            persistent: true,
          });
          logger.debug(`[RabbitMQ] Sent message to retry queue: ${retryQueue}`);

          this.channel?.ack(msg);
        }
      },
      { noAck: false },
    );
  }

  private async handleNotificationMessages(data: any) {
    const { notifyType, ...restData } = data;

    switch (notifyType) {
      case 'mail':
        await mailService.sendMail(restData);
        break;
      //   case 'server-alert':
      //     await mailService.sendAlert(restData);
      //     break;
      // case 'push-notification':
      //   await alertService.send(restData);
      //   break;
      // case 'sms':
      //   await smsService.sendSms(restData, SmsProvider.Termii);
      //   break;
      default:
        break;
    }
  }

  public async publishToQueue(queue: QueueType, data: object) {
    if (!this.channel) {
      logger.debug('[RabbitMQ] Channel is closed. Attempting to reconnect...');
      this.connectWithRetry();
      return false;
    }

    try {
      await this.channel?.assertQueue(queue, { durable: true });
      this.channel?.sendToQueue(queue, Buffer.from(JSON.stringify(data)), {
        persistent: true,
      });
      return true;
    } catch (error) {
      logger.debug('Failed to send message:');
      return false;
    }
  }

  private setupGracefulShutdown() {
    const shutdown = async () => {
      logger.debug('Gracefully shutting down RabbitMQ connection...');
      await this.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }

  public async close() {
    if (this.channel) {
      await this.channel.close();
      this.channel = null;
    }

    if (this.connection) {
      await this.connection.close();
      this.connection = null;
    }
  }
}

export default RabbitmqClientConsumer.getInstance();
