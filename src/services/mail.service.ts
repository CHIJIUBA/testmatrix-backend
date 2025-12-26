import { createTransport, Transporter } from 'nodemailer';
import SMTPPool from 'nodemailer/lib/smtp-pool';
import serverConfig from '../config/server.config';
import { MailOptionsAttributeI, ServerAlertOptionsAttributeI } from '../interfaces/mail.interface';
import fs from 'fs';
import Handlebars from 'handlebars';
import Mail from 'nodemailer/lib/mailer';
import { BadRequestError } from '../errors';
import logger from '../logger';
class MailService {
  private transporter: Transporter<SMTPPool.SentMessageInfo> = createTransport({
    host: 'smtp.ethereal.email', // smtp.testmail.app
    port: 587, // 587
    secure: false, // Changed from requireTLS
    auth: {
      user: 'dylan.larson@ethereal.email', // Your testmail.app namespace
      pass: '7wrdFhPsKF55PzrWNK', // Your testmail.app API key
    },
    pool: true, // Enable connection pooling
    maxConnections: 5, // Limit concurrent connections
    maxMessages: 100, // Max messages per connection
  });

  public async sendMail(options: MailOptionsAttributeI) {
    const { to, from, subject, body, templateName, replacements, attachments, bcc, cc } = options;

    let mailData: Mail.Options = {
      from: `${from ? from : 'Dylan Larson'} <dylan.larson@ethereal.email>`,
      to: to,
      subject: subject,
    };

    // Debug logs for tracking email properties
    logger.debug(`Mail Email Sender: Dylan Larson`);
    logger.debug(`Mail From: ${mailData.from}`);
    logger.debug(`Mail To: ${mailData.to}`);
    logger.debug(`Mail Template: ${templateName}`);
    if (cc) logger.debug(`Mail CC: ${cc}`);
    if (bcc) logger.debug(`Mail BCC: ${bcc}`);
    logger.debug(`Mail Subject: ${mailData.subject}`);

    if (templateName) {
      const filePath = `./src/resources/templates/${templateName}.html`;
      const source = fs.readFileSync(filePath, 'utf-8').toString();
      const template = Handlebars.compile(source);
      const html = template(replacements);

      mailData.html = html;
    } else if (body) {
      mailData.html = body;
    } else {
      throw new BadRequestError('Body or template is required.');
    }

    // Add optional parameters
    if (cc) mailData.cc = cc;
    if (bcc) mailData.bcc = bcc;
    if (attachments) mailData.attachments = attachments;

    try {
      return await this.sendMailWithRetry(mailData);
    } catch (error) {
      throw error;
    }
  }

  //   public async sendAlert(options: ServerAlertOptionsAttributeI) {
  //     const { service, error, req, dateTime } = options;

  //     const mailOptions: MailOptionsAttributeI = {
  //       to: 'chijiubaonyedikachukwu@gmail.com', // e.g., alerts@yournamespace.testmail.app
  //       subject: 'Critical: Uncaught Error Alert',
  //       templateName: 'uncaughtErrorAlert',
  //       replacements: {
  //         service,
  //         errorMessage: error.message || 'No error message available',
  //         errorStack: error.stack || 'No stack trace available',
  //         timestamp: dateTime,
  //         requestUrl: req.originalUrl,
  //         requestMethod: req.method,
  //         requestHeaders: JSON.stringify(req.headers, null, 2),
  //         requestBody: JSON.stringify(req.body, null, 2) || 'No body',
  //         queryParams: JSON.stringify(req.params, null, 2) || 'No query params',
  //         userAgent: req.headers['user-agent'],
  //         userIp: req.ip,
  //       },
  //     };

  //     await this.sendMail(mailOptions);
  //   }

  private async sendMailWithRetry(
    mailData: Mail.Options,
    retries: number = 2,
  ): Promise<SMTPPool.SentMessageInfo> {
    return new Promise((resolve, reject) => {
      this.transporter.sendMail(mailData, (error: Error | null, info: SMTPPool.SentMessageInfo) => {
        if (error) {
          if (retries > 0 && error.message.includes('Concurrent connections limit exceeded')) {
            setTimeout(() => {
              this.sendMailWithRetry(mailData, retries - 1)
                .then(resolve)
                .catch(reject);
            }, 2000); // Wait 2 seconds before retrying
          } else {
            logger.debug(`Error in sending mail: ${error}`);
            reject(error);
          }
        } else {
          logger.debug(`Email ${info.messageId} sent: ${info.response}`);
          resolve(info);
        }
      });
    });
  }
}

export default new MailService();
