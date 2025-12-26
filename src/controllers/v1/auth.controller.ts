import { Request, Response } from 'express';

import BaseController from '../base.controller';
import AuthService from '../../services/auth.service';
import serverConfig from '../../config/server.config';
import mailService from '../../services/mail.service';

class AuthController extends BaseController {
  private authService: AuthService;

  constructor() {
    super();
    this.authService = new AuthService();
  }

  public register = this.asyncHandler(async (req: Request, res: Response) => {
    const { email, password, role, organizationId } = req.body;

    const result = await this.authService.register({ email, password, role, organizationId });

    // Set refresh token as HttpOnly cookie for security
    res.cookie('jid', result.tokens.refreshToken, {
      httpOnly: true,
      secure: serverConfig.isProduction(),
      sameSite: 'strict',
      path: '/api/v1/auth/refresh',
    });

    this.sendSuccess(res, result, 'User registered successfully', 201);
  });

  public login = this.asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const result = await this.authService.login({ email, password });

    res.cookie('jid', result.tokens.refreshToken, {
      httpOnly: true,
      secure: serverConfig.isProduction(),
      sameSite: 'strict',
      path: '/api/v1/auth/refresh',
    });

    this.sendSuccess(res, result, 'Login successful');
  });

  public refresh = this.asyncHandler(async (req: Request, res: Response) => {
    const refreshToken = req.cookies?.jid || req.body?.refreshToken;

    if (!refreshToken) {
      this.sendError(res, 'Refresh token not provided', 401);
    }

    const tokens = await this.authService.refresh(refreshToken);

    res.cookie('jid', tokens.refreshToken, {
      httpOnly: true,
      secure: serverConfig.isProduction(),
      sameSite: 'strict',
      path: '/api/v1/auth/refresh',
    });

    this.sendSuccess(res, tokens, 'Token refreshed');
  });

  async forgotPassword(req: Request, res: Response) {
    const resetToken = '23456789abcdef'; // In real implementation, generate a secure token

    // Send password reset email
    await mailService.sendMail({
      to: 'chijiuba.victory@snapnetsolutions.com',
      subject: 'Password Reset Request',
      templateName: 'passwordReset',
      replacements: {
        resetLink: `https://testmatrix.com/reset-password?token=${resetToken}`,
        userName: 'Chijiuba Onyedikachukwu',
        expiryTime: '1 hour',
      },
    });

    res.json({ message: 'Reset email sent' });
  }
}

export default AuthController;
export { AuthController };
