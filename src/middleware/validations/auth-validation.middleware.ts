import { NextFunction, Request, Response } from 'express';

import { ValidationError } from '../../errors';
import { UserRoles } from '../../interfaces/models-interfaces/user.interface';

class AuthValidation {
  private isValidEmail(email: string): boolean {
    // Lightweight email check to avoid extra deps
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  private assertCredentials(email?: unknown, password?: unknown): void {
    if (typeof email !== 'string' || !this.isValidEmail(email)) {
      throw new ValidationError('A valid email is required');
    }
    if (typeof password !== 'string' || password.length < 6) {
      throw new ValidationError('Password must be at least 6 characters');
    }
  }

  public validateRegister = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const { email, password, role } = req.body || {};
      this.assertCredentials(email, password);

      if (role && !Object.values(UserRoles).includes(role)) {
        throw new ValidationError('Invalid role supplied');
      }

      next();
    } catch (error) {
      next(error);
    }
  };

  public validateLogin = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const { email, password } = req.body || {};
      this.assertCredentials(email, password);
      next();
    } catch (error) {
      next(error);
    }
  };

  public validateRefresh = (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const tokenFromBody = req.body?.refreshToken;
      const tokenFromCookie = req.cookies?.jid;
      if (!tokenFromBody && !tokenFromCookie) {
        throw new ValidationError('Refresh token not provided');
      }
      next();
    } catch (error) {
      next(error);
    }
  };
}

const authValidation = new AuthValidation();
export default authValidation;
export { AuthValidation };
