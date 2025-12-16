import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import { ConflictError, UnauthorizedError } from '../errors';
import { AuthPayload } from '../interfaces/common.interface';
import { User } from '../db/models';
import BaseService from './base.service';
import serverConfig from '../config/server.config';
import {
  UserAttributes,
  UserRoles,
  UserStatuses,
} from '../interfaces/models-interfaces/user.interface';
import {
  AuthTokens,
  RegisterInput,
  LoginInput,
  AuthResult,
} from '../interfaces/auth-service/auth-service.interface';

class AuthService extends BaseService<User> {
  constructor() {
    super(User);
  }

  private sanitizeUser(user: User): Omit<UserAttributes, 'passwordHash'> {
    const { passwordHash, ...rest } = user.get({ plain: true });
    return rest;
  }

  private buildAuthPayload(user: UserAttributes): AuthPayload {
    return {
      userId: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    };
  }

  private signTokens(payload: AuthPayload): AuthTokens {
    const accessToken = jwt.sign(payload, serverConfig.jwt.secret, {
      //   expiresIn: serverConfig.jwt.expiresIn || '15m',
      expiresIn: '15m',
      algorithm: 'HS256',
    });

    const refreshToken = jwt.sign({ userId: payload.userId }, serverConfig.jwt.refreshSecret, {
      //   expiresIn: serverConfig.jwt.refreshExpiresIn,
      expiresIn: '7d',
      algorithm: 'HS256',
    });

    return { accessToken, refreshToken };
  }

  async register(input: RegisterInput): Promise<AuthResult> {
    const existing = await User.findOne({ where: { email: input.email } });
    if (existing) {
      throw new ConflictError('Email already in use');
    }

    const passwordHash = await argon2.hash(input.password);

    const user = await User.create({
      email: input.email,
      passwordHash,
      role: input.role || UserRoles.CANDIDATE,
      organizationId: input.organizationId,
      status: UserStatuses.ACTIVE,
    });

    const payload = this.buildAuthPayload(user);
    const tokens = this.signTokens(payload);

    return { user: this.sanitizeUser(user), tokens };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const user = await User.findOne({ where: { email: input.email } });
    if (!user) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const isValid = await argon2.verify(user.passwordHash, input.password);
    if (!isValid) {
      throw new UnauthorizedError('Invalid credentials');
    }

    const payload = this.buildAuthPayload(user);
    const tokens = this.signTokens(payload);

    return { user: this.sanitizeUser(user), tokens };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    try {
      const decoded = jwt.verify(refreshToken, serverConfig.jwt.refreshSecret) as {
        userId: string;
      };
      const user = await User.findByPk(decoded.userId);

      if (!user) {
        throw new UnauthorizedError('Invalid refresh token');
      }

      const payload = this.buildAuthPayload(user);
      return this.signTokens(payload);
    } catch (error) {
      throw new UnauthorizedError('Invalid refresh token');
    }
  }
}

export default AuthService;
export { AuthService, AuthResult, AuthTokens };
