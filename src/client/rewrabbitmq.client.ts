import amqp from 'amqplib';
import mailService from '../services/mail.service';

/**
 * Main producer function that demonstrates RabbitMQ message publishing.
 * Establishes a connection to RabbitMQ server, creates a channel, and sends sample messages
 * to different queues (email-queue and sms-queue).
 * Automatically closes the channel and connection after sending all messages.
 * 
 * @returns {Promise<void>}
 * @throws {Error} If connection to RabbitMQ fails or message sending fails
 */
const runProducer = async (): Promise<void> => {
  const connection = await amqp.connect(process.env.RABBITMQ_URL || '');
  const channel = await connection.createChannel();

  /**
   * Sends a raw string message to a specified RabbitMQ queue.
   * Ensures the queue exists (durable) before sending.
   * Messages are converted to Buffer format for transmission.
   * 
   * @param {string} queue - The name of the queue to send the message to
   * @param {string} message - The message content as a string
   * @returns {Promise<void>}
   */
  const sendMessage = async (queue: string, message: string): Promise<void> => {
    await channel.assertQueue(queue, { durable: true });
    channel.sendToQueue(queue, Buffer.from(message));
    console.log(`Message sent to ${queue}: ${message}`);
  };

  /**
   * Sends a structured notification payload to a specified queue.
   * Accepts any object payload, serializes it to JSON, and sends it as a message.
   * Wrapper function that simplifies sending structured data through RabbitMQ.
   * 
   * @param {string} queue - The name of the queue to send the notification to
   * @param {any} payload - The notification data object (will be JSON stringified)
   * @returns {Promise<void>}
   */
  const sendNotification = async (queue: string, payload: any): Promise<void> => {
    const message = JSON.stringify(payload);
    await sendMessage(queue, message);
  };

  // Example usage
  const emailPayload = {
    to: 'receiver@example.com',
    from: 'sender@example.com',
    subject: 'Sample Email',
    body: 'This is a sample email notification',
  };
  await sendNotification('email-queue', emailPayload);

  const smsPayload = {
    phoneNumber: '1234567890',
    message: 'This is a sample SMS notification',
  };
  await sendNotification('sms-queue', smsPayload);

  await channel.close();
  await connection.close();
};

runProducer()
  .then(() => {
    console.log('Producer finished sending messages.');
  })
  .catch((error) => {
    console.error('Failed to run RabbitMQ producer', error);
  });
