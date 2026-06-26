import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

/**
 * 简单请求日志：method · path · status · latency
 */
export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const start = Date.now();
  const rid = req.requestId;
  res.on('finish', () => {
    const ms = Date.now() - start;
    logger.info(
      {
        requestId: rid,
        method: req.method,
        path: req.path,
        status: res.statusCode,
        latencyMs: ms,
        userId: req.user?.id,
      },
      'http',
    );
  });
  next();
}
