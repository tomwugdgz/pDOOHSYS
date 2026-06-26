/**
 * PostgreSQL 适配层（预留）：当 DB_TYPE=postgres 时切换
 * 复用 better-sqlite3 的同步 API 形态，PG 走 knex + pg
 */
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface DbAdapter {
  query<T = unknown>(sql: string, params?: unknown[]): Promise<T[]>;
  run(sql: string, params?: unknown[]): Promise<{ changes: number; lastInsertRowid: number | string }>;
  close(): Promise<void>;
}

export async function getPgAdapter(): Promise<DbAdapter | null> {
  if (env.DB_TYPE !== 'postgres') return null;
  // 实际部署时填入真实 PG 配置；MVP 阶段仅占位
  logger.warn('pg adapter is a placeholder; not implemented in MVP');
  return null;
}
