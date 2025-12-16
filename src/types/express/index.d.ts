import { AuthPayload } from '../../interfaces/common.interface';

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    interface Request {
      user?: AuthPayload;
    }
  }
}

export {};
