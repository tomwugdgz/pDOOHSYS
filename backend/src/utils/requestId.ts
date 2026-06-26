import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const rid = (req.headers['x-request-id'] as string) || randomUUID().replace(/-/g, '').slice(0, 16);
  req.requestId = rid;
  res.setHeader('X-Request-Id', rid);
  next();
}
