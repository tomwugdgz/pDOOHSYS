import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { ok } from '../utils/response';
import { getSummary } from '../services/dashboard.service';

export const dashboardRoutes = Router();
dashboardRoutes.use(authMiddleware);

dashboardRoutes.get('/summary', async (_req, res) => {
  const r = await getSummary();
  ok(res, r);
});
