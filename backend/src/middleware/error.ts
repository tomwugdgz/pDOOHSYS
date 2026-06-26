import { Request, Response, NextFunction } from 'express';
import { fail } from '../utils/response';
import { ERROR_CODES } from '../config/constants';
import { logger } from '../utils/logger';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(public code: number, message: string, public status = 200) {
    super(message);
    this.name = 'AppError';
  }
}

export function notFoundHandler(req: Request, res: Response, _next: NextFunction): void {
  // Fallback root for routing issues
  if (req.path === '/' && req.method === 'GET') {
    res.json({
      status: 'ok',
      name: 'AIpDOOH Backend',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      defaultAccounts: {
        admin: '123456',
        boss: '123456',
        sales01: '123456',
        cs01: '123456',
        ops01: '123456',
        rd01: '123456',
      },
    });
    return;
  }
  fail(res, ERROR_CODES.NOT_FOUND, `路由不存在：${req.method} ${req.path}`, 404);
}

export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    fail(res, err.code, err.message, err.status);
    return;
  }
  if (err instanceof ZodError) {
    fail(res, ERROR_CODES.BAD_REQUEST, `参数错误：${err.issues.map((i) => i.path.join('.')).join(', ')}`, 400);
    return;
  }
  logger.error({ err, requestId: req.requestId, path: req.path }, 'unhandled.error');
  fail(res, ERROR_CODES.INTERNAL, '服务器内部错误', 500);
}
