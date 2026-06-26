import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';

import { env } from './config/env';
import { logger } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/error';
import { requestIdMiddleware } from './middleware/requestId';

import { authRoutes } from './routes/auth.routes';
import { dashboardRoutes } from './routes/dashboard.routes';
import { decisionRoutes } from './routes/decision.routes';
import { salesRoutes } from './routes/sales.routes';
import { messagesRoutes } from './routes/messages.routes';
import { pendingRoutes } from './routes/pending.routes';
import { progressRoutes } from './routes/progress.routes';
import { agentRoutes } from './routes/agent.routes';
import { dailyRoutes } from './routes/daily.routes';

import { mapRoutes } from './routes/map.routes';
import { communityRoutes } from './routes/community.routes';
import { contractsRoutes } from './routes/contracts.routes';
import { creativeRoutes } from './routes/creative.routes';
import { serviceRoutes } from './routes/service.routes';
import { knowledgeRoutes } from './routes/knowledge.routes';
import { rdRoutes } from './routes/rd.routes';
import { dataRoutes } from './routes/data.routes';

export const app: Application = express();

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: env.CORS_ORIGIN.split(','), credentials: true }));
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(requestIdMiddleware);

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// 健康检查 + 根路径
app.get('/', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    name: 'AIpDOOH Backend',
    version: '0.1.0',
    timestamp: new Date().toISOString(),
    endpoints: {
      auth: '/api/auth',
      dashboard: '/api/dashboard/summary',
      decision: '/api/decision/ask',
      pending: '/api/pending',
      progress: '/api/progress/gantt',
      daily: '/api/daily',
      messages: '/api/messages',
      agent: '/api/agent/health',
      map: '/api/map/points',
    },
    defaultAccounts: {
      admin: '123456',
      boss: '123456',
      sales01: '123456',
      cs01: '123456',
      ops01: '123456',
      rd01: '123456',
    },
  });
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '0.1.0' });
});

// 业务路由
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/decision', decisionRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/pending', pendingRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/daily', dailyRoutes);

// 预留 8 路由
app.use('/api/map', mapRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/contracts', contractsRoutes);
app.use('/api/creative', creativeRoutes);
app.use('/api/service', serviceRoutes);
app.use('/api/knowledge', knowledgeRoutes);
app.use('/api/rd', rdRoutes);
app.use('/api/data', dataRoutes);

// 404 + 错误
app.use(notFoundHandler);
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  errorHandler(err, req, res, _next);
});

logger.info({ env: env.NODE_ENV, port: env.PORT }, 'app.assembled');
