import amqp from 'amqplib';
import logger from '../logger';
import testingService from '../services/testing.service';
import { QueueType, QueueTypeWithHandler } from '../interfaces/rabitmq.interfaces';

class RabbitmqClient {
  private static instance: RabbitmqClient;
  private connection: amqp.ChannelModel | null = null;
  private channel: amqp.Channel | null = null;
  private readonly connectionRetryInterval = 1000;
  private readonly maxConnectionRetryInterval = 30000;
  private readonly prefetchCount = 5;
  private readonly messageRetryDelay = 10000;
  private connecting = false;
  private maxRetries = 5;

  private queueHandlers: Record<QueueTypeWithHandler, (data: any) => Promise<void>> = {
    [QueueType.SHARE_INVOICE_VIA_EMAIL]: this.handleShareInvoiceViaEmail,
    [QueueType.TestQueue]: this.handleTestQueueMessage,
  };

  /**
   * Returns the singleton instance of RabbitmqClient.
   * Creates a new instance if one doesn't exist.
   * @returns The RabbitmqClient singleton instance
   */
  public static getInstance(): RabbitmqClient {
    if (!RabbitmqClient.instance) {
      RabbitmqClient.instance = new RabbitmqClient();
    }
    return RabbitmqClient.instance;
  }

  /**
   * Initializes the RabbitMQ connection and sets up graceful shutdown handlers.
   * Should be called once when the application starts.
   */
  public async init() {
    await this.connectWithRetry();
    this.setupGracefulShutdown();
  }

  /**
   * Connects to RabbitMQ with exponential backoff retry logic.
   * Creates connection and channel, sets up error handlers, registers consumers.
   * Retries indefinitely with increasing delays (1s to max 30s) until connected.
   */
  private async connectWithRetry() {
    if (this.connecting) return;
    this.connecting = true;
    let backoff = this.connectionRetryInterval;

    while (!this.connection) {
      try {
        logger.debug('[RabbitMQ] Attempting connection...');

        this.connection = await amqp.connect(process.env.RABBITMQ_URL || '');

        this.connection.on('error', (err) => {
          logger.error('[RabbitMQ] Connection error:', err);
        });

        this.connection.on('close', async () => {
          logger.info('[RabbitMQ] Connection closed, reconnecting...');
          await this.close();
          this.reconnect();
        });

        this.channel = await this.connection.createChannel();
        this.channel.on('error', (err) => {
          logger.error('[RabbitMQ] Channel error:', err);
        });

        this.channel.on('close', async () => {
          logger.info('[RabbitMQ] Channel closed, reconnecting...');
          await this.close();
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

  /**
   * Reconnects to RabbitMQ after connection loss.
   * Closes existing connection and initiates a new connection attempt.
   */
  private async reconnect() {
    this.connecting = false;

    await this.close();
    await this.connectWithRetry();
  }

  /**
   * Utility function to create a delay using promises.
   * @param ms - The number of milliseconds to wait
   * @returns A promise that resolves after the specified delay
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Registers all queue consumers defined in queueHandlers.
   * For each queue, creates the three-queue system (main, retry, dead letter) and starts a consumer.
   * Called automatically after successful RabbitMQ connection.
   */
  private async registerQueueHandlers() {
    for (const queueKey of Object.keys(this.queueHandlers) as QueueTypeWithHandler[]) {
      const handler = this.queueHandlers[queueKey].bind(this);
      await this.setupQueueWithRetry(queueKey);
      await this.handleQueueMessages(queueKey, handler);
    }
  }

  /**
   * Creates a three-queue system for the given queue: main, retry, and dead letter queues.
   * Failed messages are automatically sent to retry queue, wait for TTL (10s), then return to main queue.
   * After max retries, messages are sent to dead letter queue for manual inspection.
   * @param queue - The main queue name
   */
  private async setupQueueWithRetry(queue: string) {
    const retryQueue = `${queue}_retry`;
    const deadletterQueue = `${queue}_deadletter`;

    // Main queue
    await this.channel?.assertQueue(queue, {
      durable: true,
    });

    // Retry queue (sends back to main after TTL)
    await this.channel?.assertQueue(retryQueue, {
      durable: true,
      arguments: {
        'x-dead-letter-exchange': '',
        'x-dead-letter-routing-key': queue,
        'x-message-ttl': this.messageRetryDelay,
      },
    });

    // Dead Letter Queue: Final failed message resting place
    await this.channel?.assertQueue(deadletterQueue, {
      durable: true,
    });
  }

  /**
   * Sets up a consumer to continuously listen for messages on a queue.
   * Parses incoming messages as JSON and passes them to the handler function.
   * Acknowledges successful messages or sends failed messages to retry/dead letter queues.
   * @param queue - The queue name to consume from
   * @param handler - The async function to process each message
   */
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
          logger.debug(`[RabbitMQ] Processing message from queue: ${queue}`);
          const data = JSON.parse(msg.content.toString());

          await handler(data);

          this.channel?.ack(msg);
          logger.debug(`[RabbitMQ] Acked message from ${queue}`);
        } catch (error) {
          await this.handleMessageFailure(queue, msg, error);
        }
      },
      { noAck: false },
    );
  }

  /**
   * Publishes a message to a RabbitMQ queue.
   * Creates the queue if it doesn't exist and sends the data as a persistent message.
   * @param queue - The queue name to publish to
   * @param data - The data object to send (will be serialized to JSON)
   * @returns true if published successfully, false if channel is closed or an error occurs
   */
  public async publishToQueue(queue: QueueType, data: object) {
    if (!this.channel) {
      logger.warn('[RabbitMQ] Channel is closed. Attempting to reconnect...');
      this.connectWithRetry();
      return false;
    }

    try {
      await this.channel?.assertQueue(queue, { durable: true });
      this.channel?.sendToQueue(queue, Buffer.from(JSON.stringify(data)), {
        persistent: true,
      });

      logger.debug(`[RabbitMQ] Job published to queue: ${queue}`);

      return true;
    } catch (error) {
      logger.debug('Failed to send message:');
      return false;
    }
  }

  /**
   * Handles failed message processing with retry logic.
   * Sends messages to retry queue (up to maxRetries) or dead letter queue if max retries exceeded.
   * @param queue - The queue name where the message failed
   * @param msg - The RabbitMQ message that failed
   * @param failureError - The error that occurred during processing
   */
  private async handleMessageFailure(queue: string, msg: amqp.Message, failureError: any) {
    try {
      const retryCount = msg.properties.headers?.['x-retry-count'] || 0;

      if (retryCount < this.maxRetries) {
        logger.debug(
          `[RabbitMQ] Error handling message from ${queue}: ${
            failureError?.message || failureError
          }`,
        );

        const retryQueue = `${queue}_retry`;
        this.channel?.sendToQueue(retryQueue, msg.content, {
          persistent: true,
          headers: {
            'x-retry-count': retryCount + 1,
          },
        });

        logger.debug(
          `[RabbitMQ] Sent message to retry queue: ${retryQueue}, Attempt: ${retryCount}`,
        );
      } else {
        const deadletterQueue = `${queue}_deadletter`;

        this.channel?.sendToQueue(deadletterQueue, msg.content, {
          persistent: true,
        });

        logger.debug('[RabbitMQ] Max retries exceeded, sent to deadletter');
      }

      this.channel?.ack(msg);
    } catch (error) {
      logger.debug('Failed to handle message failure:');
      this.channel?.nack(msg);
    }
  }

  /**
   * Handler for SHARE_INVOICE_VIA_EMAIL queue messages.
   * Processes invoice sharing requests via email.
   * @param data - Message data containing billingId, employeeIds, and companyId
   */
  private async handleShareInvoiceViaEmail(data: any) {
    // await billingService.processShareViaEmail(data.billingId, data.employeeIds, data.companyId);
    // I want to send a mail here and see how it works
  }

  /**
   * Handler for TestQueue messages.
   * Sends a test password reset email using the provided data.
   * @param data - Message data containing name and email
   */
  private async handleTestQueueMessage(data: any) {
    await testingService.sendTestPasswordResetEmail(data.name, data.email);
  }

  /**
   * Sets up graceful shutdown handlers for SIGINT and SIGTERM signals.
   * Ensures RabbitMQ connection is properly closed before application exits.
   */
  private setupGracefulShutdown() {
    const shutdown = async () => {
      logger.debug('Gracefully shutting down RabbitMQ connection...');
      await this.close();
      process.exit(0);
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  }

  /**
   * Closes the RabbitMQ channel and connection.
   * Sets references to null after closing to allow garbage collection.
   */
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

export default RabbitmqClient.getInstance();
