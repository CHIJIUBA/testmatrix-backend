import mailService from './mail.service';
import logger from '../logger';

class TestingService {
  public async sendTestPasswordResetEmail(): Promise<void> {
    logger.debug("Starting 'Password Reset Email Test'...");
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
      logger.debug("Completed 'Password Reset Email Test' - Email sent successfully!");
    } catch (error) {
      logger.error('Failed to send password reset email:', { error });
    }
  }
}

export default new TestingService();
