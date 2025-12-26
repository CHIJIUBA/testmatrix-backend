import cron from 'node-cron';
import mailService from './mail.service';
import logger from '../logger';

class CronJobService {
  private timezone: string;

  constructor() {
    this.timezone = 'Africa/Lagos';
  }

  /**
   * Sends a password reset email every 1 minute to chijiuba.onyedika@gmail.com.
   * Runs continuously for testing email functionality.
   * Cron expression: '* * * * *' (every minute)
   */
  public handlePasswordResetEmailTest() {
    cron.schedule(
      '* * * * *',
      async () => {
        logger.debug("Starting 'Password Reset Email Test' cron job...");

        try {
          const resetToken = `test_token_${Date.now()}`;
          const resetLink = `https://testmatrix.com/reset-password?token=${resetToken}`;

          await mailService.sendMail({
            to: 'chijiubaonyedikachukwu@gmail.com',
            subject: 'Password Reset Request - TestMatrix',
            templateName: 'passwordReset',
            replacements: {
              userName: 'Chijiuba Onyedikachukwu',
              resetLink: resetLink,
              expiryTime: '24 hours',
              year: new Date().getFullYear().toString(),
            },
          });

          logger.debug("Completed 'Password Reset Email Test' cron job - Email sent successfully!");
        } catch (error) {
          logger.error('Failed to send password reset email in cron job:', { error });
        }
      },
      {
        timezone: this.timezone,
      },
    );
  }
}

export default new CronJobService();
