import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { getLatestHealth } from '../services/agent.service';
import { emptyPage } from '../services/skeleton.service';

export const dataRoutes = Router();
dataRoutes.use(authMiddleware);

dataRoutes.get('/sources', requireMenu('data'), async (_req, res) => {
  // 复用 Agent 健康数据
  const h = await getLatestHealth();
  const skeleton = emptyPage('data', '数据连接');
  ok(res, { ...skeleton, health: h.latest });
});
