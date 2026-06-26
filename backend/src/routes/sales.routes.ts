import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { getFunnel, getLeaderboard } from '../services/sales.service';

export const salesRoutes = Router();
salesRoutes.use(authMiddleware);

salesRoutes.get('/funnel', requireMenu('sales'), async (req, res) => {
  const period = String(req.query.period ?? 'month');
  const r = await getFunnel(period);
  ok(res, r);
});

salesRoutes.get('/leaderboard', requireMenu('sales'), (req, res) => {
  const period = String(req.query.period ?? 'month');
  const r = getLeaderboard(period);
  ok(res, r);
});
