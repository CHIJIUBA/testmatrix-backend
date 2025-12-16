import fs from 'fs';
import path from 'path';
import { LogEntry, LogLevel } from '../interfaces/logger/log-entry.interface';

class Logger {
  private logDir = path.join(process.cwd(), '.logs');

  constructor() {
    this.ensureLogDir();
  }

  private ensureLogDir(): void {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  private getLogFile(level: LogLevel): string {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `${date}-${level}.log`);
  }

  private formatLog(level: LogLevel, message: string, details?: Record<string, unknown>): string {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      ...(details && { details }),
    };
    return JSON.stringify(entry);
  }

  private write(level: LogLevel, message: string, details?: Record<string, unknown>): void {
    const logFile = this.getLogFile(level);
    const formatted = this.formatLog(level, message, details);

    // Also log to console in development
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${level.toUpperCase()}] ${message}`, details || '');
    }

    // Write to file
    fs.appendFileSync(logFile, formatted + '\n', 'utf8');
  }

  public info(message: string, details?: Record<string, unknown>): void {
    this.write('info', message, details);
  }

  public error(message: string, details?: Record<string, unknown>): void {
    this.write('error', message, details);
  }

  public warn(message: string, details?: Record<string, unknown>): void {
    this.write('warn', message, details);
  }

  public debug(message: string, details?: Record<string, unknown>): void {
    this.write('debug', message, details);
  }

  public query(sql: string, details?: Record<string, unknown>): void {
    this.write('debug', `[QUERY] ${sql}`, details);
  }
}

const logger = new Logger();

export default logger;
export { Logger };
