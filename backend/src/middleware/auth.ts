import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { fail } from '../utils/response';
import { ERROR_CODES } from '../config/constants';
import { getDb } from '../db/sqlite';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    fail(res, ERROR_CODES.UNAUTHORIZED, '未提供 Token', 401);
    return;
  }
  const token = header.slice(7);
  try {
    const payload = verifyToken(token);
    if (payload.type !== 'access') {
      fail(res, ERROR_CODES.UNAUTHORIZED, 'Token 类型错误', 401);
      return;
    }
    // 查库确保 user 仍存在且未禁用
    const row = getDb()
      .prepare('SELECT id, username, role, display_name, status FROM users WHERE id = ?')
      .get(payload.sub) as
      | { id: number; username: string; role: string; display_name: string; status: number }
      | undefined;
    if (!row || row.status !== 1) {
      fail(res, ERROR_CODES.UNAUTHORIZED, '账号不存在或已禁用', 401);
      return;
    }
    req.user = {
      id: row.id,
      username: row.username,
      role: row.role,
      displayName: row.display_name,
    };
    next();
  } catch (err) {
    fail(res, ERROR_CODES.TOKEN_EXPIRED, 'Token 无效或已过期', 401);
  }
}
