import { Application, Request, Response } from 'express';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import compression from 'compression';
import rabbitmqClient from './client/rabbitmq.client';
import rabbitmqClientConsumer from './client/consumer.client';
import cronjobService from './services/cronjob.service';
import { errorHandler } from './middleware/error-handler';
import { serverConfig } from './config';
import routes from './routes';
import logger from './logger';
import db from './db';

class Server {
  public app: Application;

  protected port: number;

  private corsOptions: cors.CorsOptions;

  constructor() {
    this.app = express();
    this.port = serverConfig.server.port;
    this.corsOptions = this.buildCorsOptions();
    this.jobs();
    this.configureMiddlewares();
    this.configureRoutes();
    this.configureErrorHandling();
  }

  private buildCorsOptions(): cors.CorsOptions {
    return {
      origin: serverConfig.cors.allowedOrigins,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    };
  }

  //handle cron jobs
  private async jobs(): Promise<void> {
    // cronjobService.handlePasswordResetEmailTest();
    cronjobService.rabbitMQPublisherTest();
  }

  private configureMiddlewares(): void {
    this.app.use(compression());
    this.app.use(helmet());
    this.app.use(cors(this.corsOptions));
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ limit: '10mb', extended: true }));
    this.app.use(cookieParser());
    this.app.use(morgan('dev'));
  }

  private configureRoutes(): void {
    this.app.use('/api/', routes);
  }

  private configureErrorHandling(): void {
    this.app.use(errorHandler);
  }

  public async initialize(): Promise<void> {
    try {
      logger.info('Initializing TestMatrix API Server...');
      await db.connect();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Failed to initialize server', { error });
      throw error;
    }
  }

  public async start(): Promise<void> {
    try {
      //initializes the server and database connection
      await this.initialize();
      //initialize rabbitmq client
      await rabbitmqClient.init();
      await rabbitmqClientConsumer.init();
      this.server = this.app.listen(this.port, () => {
        logger.info(`TestMatrix API listening on port ${this.port}`);
      });
    } catch (error) {
      logger.error('Failed to start server', { error });
      process.exit(1);
    }
  }

  public getApp(): Application {
    return this.app;
  }

  public getPort(): number {
    return this.port;
  }

  private server: any;
}

const server = new Server();

export default server;
export { Server };
