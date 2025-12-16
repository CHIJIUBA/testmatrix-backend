import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';

import { ForbiddenError, UnauthorizedError } from '../errors';
import { AuthPayload } from '../interfaces/common.interface';
import serverConfig from '../config/server.config';

class AuthMiddleware {
  private extractToken(req: Request): string | null {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      return authHeader.substring(7);
    }
    return null;
  }

  public requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
    const token = this.extractToken(req);
    if (!token) {
      return next(new UnauthorizedError('Authorization token is missing'));
    }

    try {
      const payload = jwt.verify(token, serverConfig.jwt.secret) as AuthPayload;
      req.user = payload;
      return next();
    } catch (error) {
      return next(new UnauthorizedError('Invalid or expired token'));
    }
  };

  public requireRole = (
    roles: AuthPayload['role'][],
  ): ((req: Request, res: Response, next: NextFunction) => void) => {
    return (req: Request, _res: Response, next: NextFunction) => {
      if (!req.user) {
        return next(new UnauthorizedError('Unauthorized'));
      }

      if (!roles.includes(req.user.role)) {
        return next(new ForbiddenError('Insufficient permissions'));
      }

      return next();
    };
  };
}

const authMiddleware = new AuthMiddleware();

// Named exports preserve existing import style while keeping class encapsulation.
export const requireAuth = authMiddleware.requireAuth;
export const requireRole = authMiddleware.requireRole;
export default authMiddleware;
export { AuthMiddleware };
