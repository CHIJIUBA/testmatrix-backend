import { Router, Request, Response } from 'express';

import serverConfig from '../config/server.config';
import v1Routes from './v1';

class Routes {
  public router: Router;

  constructor() {
    this.router = Router();
    this.initializeRoutes();
  }

  private initializeRoutes(): void {
    // Welcome route
    this.router.get('/', (req: Request, res: Response) => {
      res.status(200).json({
        message: 'Welcome to TestMatrix Assessment Platform',
        data: {
          service: 'test-matrix-api',
          environment: serverConfig.node.env,
          version: '0.0.0',
        },
      });
    });

    // Health check
    this.router.get('/health', (req: Request, res: Response) => {
      res.status(200).json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
      });
    });

    // V1 API routes
    this.router.use('/v1', v1Routes);
  }
}

export default new Routes().router;
