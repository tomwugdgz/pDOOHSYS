import { getDb } from '../db/sqlite';
import { hashPassword, verifyPassword } from '../utils/crypto';
import { signToken, signRefreshToken, verifyToken } from '../utils/jwt';
import { ROLE_PERMISSIONS } from '../config/constants';
import { randomUUID } from 'crypto';
import { logger } from '../utils/logger';

export interface LoginInput { username: string; password: string }
export interface AuthUser {
  id: number;
  username: string;
  role: string;
  displayName: string;
  avatar: string | null;
  permissions: string[];
}
export interface AuthResult { token: string; refreshToken: string; user: AuthUser; expiresIn: string }

export function login(input: LoginInput): AuthResult {
  const db = getDb();
  const row = db
    .prepare('SELECT id, username, password_hash, role, display_name, avatar, status FROM users WHERE username = ?')
    .get(input.username) as
    | { id: number; username: string; password_hash: string; role: string; display_name: string; avatar: string | null; status: number }
    | undefined;
  if (!row) throw new Error('账号或密码错误');
  if (row.status !== 1) throw new Error('账号已禁用');
  if (!verifyPassword(input.password, row.password_hash)) throw new Error('账号或密码错误');

  const user: AuthUser = {
    id: row.id,
    username: row.username,
    role: row.role,
    displayName: row.display_name,
    avatar: row.avatar,
    permissions: ROLE_PERMISSIONS[row.role] ?? [],
  };
  const token = signToken({ sub: user.id, username: user.username, role: user.role });
  const refreshToken = signRefreshToken({ sub: user.id, username: user.username, role: user.role });

  // 写 sessions
  const sid = randomUUID();
  const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
  db.prepare('INSERT INTO sessions (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)').run(
    sid,
    user.id,
    token,
    expires,
  );
  logger.info({ userId: user.id, username: user.username }, 'auth.login.ok');
  return { token, refreshToken, user, expiresIn: '7d' };
}

export function logout(token: string): void {
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  logger.info('auth.logout.ok');
}

export function me(token: string): AuthUser {
  const payload = verifyToken(token);
  const db = getDb();
  const row = db
    .prepare('SELECT id, username, role, display_name, avatar, status FROM users WHERE id = ?')
    .get(payload.sub) as
    | { id: number; username: string; role: string; display_name: string; avatar: string | null; status: number }
    | undefined;
  if (!row || row.status !== 1) throw new Error('账号不存在或已禁用');
  return {
    id: row.id,
    username: row.username,
    role: row.role,
    displayName: row.display_name,
    avatar: row.avatar,
    permissions: ROLE_PERMISSIONS[row.role] ?? [],
  };
}

export function refresh(refreshToken: string): { token: string } {
  const payload = verifyToken(refreshToken);
  if (payload.type !== 'refresh') throw new Error('非 Refresh Token');
  const token = signToken({ sub: payload.sub, username: payload.username, role: payload.role });
  return { token };
}

/** 工具：仅在 seed 时用 */
export function createUserDirect(username: string, password: string, role: string, displayName: string): number {
  const db = getDb();
  const r = db
    .prepare('INSERT INTO users (username, password_hash, role, display_name) VALUES (?, ?, ?, ?)')
    .run(username, hashPassword(password), role, displayName);
  return Number(r.lastInsertRowid);
}
