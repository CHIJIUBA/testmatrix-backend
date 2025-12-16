import { Sequelize, Options, QueryTypes } from 'sequelize';

import { serverConfig } from '../config';
import logger from '../logger';
import { initModels } from './models';

class DB {
  public sequelize: Sequelize | null = null;

  private connectionRetries = 0;

  private maxRetries = 5;

  private retryInterval = 3000;

  async connect(): Promise<Sequelize> {
    try {
      const options: Options = {
        logging: (msg: string) => logger.query(msg),
        dialect: 'mysql',
        host: serverConfig.database.host,
        port: serverConfig.database.port,
        database: serverConfig.database.name,
        username: serverConfig.database.user,
        password: serverConfig.database.password,
        pool: {
          max: 10,
          min: 2,
          acquire: 30000,
          idle: 10000,
        },
        define: {
          timestamps: true,
          underscored: true,
        },
        benchmark: serverConfig.node.env === 'development',
      };

      this.sequelize = new Sequelize(options);

      // Test connection
      await this.sequelize.authenticate();
      logger.info('Database connected successfully');

      // Initialize models
      await initModels(this.sequelize);
      logger.info('Database models initialized');

      return this.sequelize;
    } catch (error) {
      if (this.connectionRetries < this.maxRetries) {
        this.connectionRetries++;
        logger.warn(`Database connection failed, retrying in ${this.retryInterval}ms...`, {
          attempt: this.connectionRetries,
          maxRetries: this.maxRetries,
        });

        await new Promise((resolve) => setTimeout(resolve, this.retryInterval));
        return this.connect();
      }

      logger.error('Failed to connect to database after retries', { error });
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.sequelize) {
      await this.sequelize.close();
      logger.info('Database disconnected');
    }
  }

  getSequelize(): Sequelize {
    if (!this.sequelize) {
      throw new Error('Database not connected. Call connect() first.');
    }
    return this.sequelize;
  }

  async raw(sql: string, options?: any): Promise<any> {
    if (!this.sequelize) {
      throw new Error('Database not connected');
    }
    return this.sequelize.query(sql, { type: QueryTypes.RAW, ...options });
  }
}

const db = new DB();

export default db;
export { DB };
