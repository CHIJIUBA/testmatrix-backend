import { UserAttributes, UserRoles } from '../models-interfaces/user.interface.js';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface RegisterInput {
  email: string;
  password: string;
  role?: UserRoles;
  organizationId?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface AuthResult {
  user: Omit<UserAttributes, 'passwordHash'>;
  tokens: AuthTokens;
}
export { AuthTokens, RegisterInput, LoginInput, AuthResult };
