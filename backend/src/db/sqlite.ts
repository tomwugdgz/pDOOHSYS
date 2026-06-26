/**
 * Node 22 内置 node:sqlite 封装
 * API 形态兼容 better-sqlite3，避免 native 编译
 */
// @ts-expect-error node:sqlite built-in, types may not be installed
import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import fs from 'fs';
import { env } from '../config/env';
import { logger } from '../utils/logger';

export interface RowObject { [key: string]: unknown }

let _db: DatabaseSync | null = null;
let _wrapper: Db | null = null;

export interface Db {
  prepare(sql: string): Stmt;
  exec(sql: string): void;
  transaction<T extends (...args: unknown[]) => unknown>(fn: T): T;
  close(): void;
}

export interface Stmt {
  all(...params: unknown[]): RowObject[];
  get(...params: unknown[]): RowObject | undefined;
  run(...params: unknown[]): { changes: number; lastInsertRowid: number | bigint };
}

function rowToObject(row: unknown): RowObject {
  if (!row) return {};
  if (typeof row === 'object' && !Array.isArray(row)) {
    const obj: RowObject = {};
    for (const [k, v] of Object.entries(row)) obj[k] = v;
    return obj;
  }
  return {};
}

function buildStmt(sql: string): Stmt {
  const raw = getRawDb();
  return {
    all(...params: unknown[]) {
      const s = raw.prepare(sql);
      const rows = params.length > 0 ? s.all(...(params as never[])) : s.all();
      if (Array.isArray(rows)) return rows.map(rowToObject);
      return [];
    },
    get(...params: unknown[]) {
      const s = raw.prepare(sql);
      const row = params.length > 0 ? s.get(...(params as never[])) : s.get();
      return row ? rowToObject(row) : undefined;
    },
    run(...params: unknown[]) {
      const s = raw.prepare(sql);
      const r = params.length > 0 ? s.run(...(params as never[])) : s.run();
      return { changes: r.changes, lastInsertRowid: typeof r.lastInsertRowid === 'bigint' ? Number(r.lastInsertRowid) : r.lastInsertRowid };
    },
  };
}

function getRawDb(): DatabaseSync {
  if (_db) return _db;
  const dbPath = path.resolve(process.cwd(), env.DB_PATH);
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(dbPath);
  try {
    db.exec('PRAGMA journal_mode = WAL');
    db.exec('PRAGMA foreign_keys = ON');
  } catch (e) {
    logger.warn({ err: e }, 'db.pragma.warn');
  }
  _db = db;
  logger.info({ dbPath }, 'db.connected');
  return _db;
}

export function getDb(): Db {
  if (_wrapper) return _wrapper;
  const raw = getRawDb();
  _wrapper = {
    prepare: (sql: string) => buildStmt(sql),
    exec: (sql: string) => {
      for (const stmt of sql.split(/;\s*\n/).map((s) => s.trim()).filter(Boolean)) {
        raw.exec(stmt);
      }
    },
    transaction<T extends (...args: unknown[]) => unknown>(fn: T): T {
      return ((...args: unknown[]) => {
        raw.exec('BEGIN');
        try {
          const r = fn(...args);
          raw.exec('COMMIT');
          return r;
        } catch (e) {
          try { raw.exec('ROLLBACK'); } catch { /* ignore */ }
          throw e;
        }
      }) as T;
    },
    close: () => {
      raw.close();
      _db = null;
      _wrapper = null;
    },
  };
  return _wrapper;
}

export function closeDb(): void {
  if (_wrapper) {
    _wrapper.close();
    _wrapper = null;
    _db = null;
  }
}
