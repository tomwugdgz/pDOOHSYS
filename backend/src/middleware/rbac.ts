import { Request, Response, NextFunction } from 'express';
import { ROLE_PERMISSIONS } from '../config/constants';
import { fail } from '../utils/response';
import { ERROR_CODES } from '../config/constants';

/**
 * 校验当前用户对某个 menu key 有访问权限
 */
export function requireMenu(menuKey: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      fail(res, ERROR_CODES.UNAUTHORIZED, '请先登录', 401);
      return;
    }
    const perms = ROLE_PERMISSIONS[req.user.role] ?? [];
    if (!perms.includes('*') && !perms.includes(menuKey)) {
      fail(res, ERROR_CODES.FORBIDDEN, `角色 ${req.user.role} 无权访问 ${menuKey}`, 403);
      return;
    }
    next();
  };
}

/**
 * 校验当前用户是否为指定角色之一
 */
export function requireRole(...roles: string[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      fail(res, ERROR_CODES.UNAUTHORIZED, '请先登录', 401);
      return;
    }
    if (!roles.includes(req.user.role)) {
      fail(res, ERROR_CODES.FORBIDDEN, `需要角色：${roles.join(' / ')}`, 403);
      return;
    }
    next();
  };
}
