import pino from 'pino';
import { env } from '../config/env';

const isDev = env.NODE_ENV === 'development';

export const logger = pino({
  level: env.LOG_LEVEL,
  base: { service: 'aipdooh-backend' },
  timestamp: () => `,"time":"${new Date().toLocaleString('zh-CN', { hour12: false })}"`,
  formatters: {
    level: (label) => ({ level: label }),
  },
  transport: isDev
    ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS-yyyy-mm-dd HH:MM:ss' } }
    : undefined,
});

export type Logger = typeof logger;
