import { config } from 'dotenv';
import { join } from 'path';
config({ path: join(__dirname, '../../.env') });

function reqStr(name: string, defaultValue?: string): string {
  const v = process.env[name] ?? defaultValue;
  if (v === undefined) throw new Error(`Missing env: ${name}`);
  return v;
}

function num(name: string, defaultValue: number): number {
  const v = process.env[name];
  if (v === undefined) return defaultValue;
  const n = Number(v);
  if (Number.isNaN(n)) throw new Error(`Invalid number env: ${name}=${v}`);
  return n;
}

export const env = {
  NODE_ENV: reqStr('NODE_ENV', 'development'),
  PORT: num('PORT', 3001),
  LOG_LEVEL: reqStr('LOG_LEVEL', 'debug'),
  CORS_ORIGIN: reqStr('CORS_ORIGIN', 'http://localhost:5173'),

  JWT_SECRET: reqStr('JWT_SECRET', 'aipdooh-tom-jwt-secret-change-in-prod-2025'),
  JWT_EXPIRES_IN: reqStr('JWT_EXPIRES_IN', '7d'),
  BCRYPT_ROUNDS: num('BCRYPT_ROUNDS', 8),

  DB_TYPE: reqStr('DB_TYPE', 'sqlite') as 'sqlite' | 'postgres',
  DB_PATH: reqStr('DB_PATH', './data/aipdooh.db'),

  PDOOH_BASE_URL: reqStr('PDOOH_BASE_URL', 'http://47.253.159.62:5002'),
  TOM_BASE_URL: reqStr('TOM_BASE_URL', 'http://47.253.159.62:5003'),
  ROI_BASE_URL: reqStr('ROI_BASE_URL', 'http://47.253.159.62:5004'),
  COMPETE_BASE_URL: reqStr('COMPETE_BASE_URL', 'http://47.253.159.62:5005'),

  AGENT_HEALTH_CRON: reqStr('AGENT_HEALTH_CRON', '*/1 * * * *'),
  AGENT_TIMEOUT_MS: num('AGENT_TIMEOUT_MS', 8000),
  AGENT_RETRY: num('AGENT_RETRY', 1),
} as const;

export type Env = typeof env;

// DeepSeek LLM 配置
export const deepseekConfig = {
  apiKey: process.env.DEEPSEEK_API_KEY || '',
  baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
  model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
};
