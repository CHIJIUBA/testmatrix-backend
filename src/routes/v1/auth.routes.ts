import { Router } from 'express';
import AuthController from '../../controllers/v1/auth.controller';
import authValidation from '../../middleware/validations/auth-validation.middleware';

class AuthRoutes {
  public router: Router;

  private controller: AuthController;

  constructor() {
    this.router = Router();
    this.controller = new AuthController();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    this.router.post('/register', authValidation.validateRegister, this.controller.register);
    this.router.post('/login', authValidation.validateLogin, this.controller.login);
    this.router.post('/refresh', authValidation.validateRefresh, this.controller.refresh);
    this.router.post('/send-reset-password-email', this.controller.forgotPassword);
  }
}

export default new AuthRoutes().router;
