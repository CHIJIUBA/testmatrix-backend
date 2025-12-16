import { Router, Request, Response } from 'express';
import serverConfig from '../../config/server.config';
import authRoutes from './auth.routes';
import testRoutes from './test.routes';
import organizationRoutes from './organization.routes';
import examRoutes from './exam.routes';

class V1Routes {
  public router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Welcome to v1 API
    this.router.get('/', (req: Request, res: Response) => {
      res.status(200).json({
        message: 'Welcome to TestMatrix API v1',
        data: {
          service: 'test-matrix-api',
          environment: serverConfig.node.env,
          version: '1.0.0',
        },
      });
    });

    // Auth routes
    this.router.use('/auth', authRoutes);
    // Test routes
    this.router.use('/tests', testRoutes);
    // Organization routes
    this.router.use('/organizations', organizationRoutes);
    // Exam routes
    this.router.use('/exam', examRoutes);
    // TODO: Dashboard routes - /dashboard
    // TODO: Questions routes - /questions
  }
}

export default new V1Routes().router;
