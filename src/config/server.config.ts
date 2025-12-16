import dotenv from 'dotenv';

dotenv.config();

export enum ServerEnvOptions {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

class ServerConfig {
  public node = {
    env: (process.env.NODE_ENV || ServerEnvOptions.DEVELOPMENT) as ServerEnvOptions,
  };

  public server = {
    port: Number(process.env.PORT) || 3000,
  };

  public cors = {
    allowedOrigins: process.env.CORS_ORIGINS?.split(',') || ['*'],
  };

  public database = {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME || 'testmatrix',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'password',
  };

  public jwt = {
    secret: process.env.JWT_SECRET || 'dev-secret-key',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  };

  public isProduction(): boolean {
    return this.node.env === ServerEnvOptions.PRODUCTION;
  }

  public isDevelopment(): boolean {
    return this.node.env === ServerEnvOptions.DEVELOPMENT;
  }

  public isStaging(): boolean {
    return this.node.env === ServerEnvOptions.STAGING;
  }
}

const serverConfig = new ServerConfig();

export default serverConfig;
