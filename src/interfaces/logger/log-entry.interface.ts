export type LogLevel = 'info' | 'error' | 'warn' | 'debug';

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  message: string;
  details?: Record<string, unknown>;
}
