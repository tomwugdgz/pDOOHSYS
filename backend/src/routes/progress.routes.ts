import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { getGantt } from '../services/progress.service';

export const progressRoutes = Router();
progressRoutes.use(authMiddleware);

progressRoutes.get('/gantt', requireMenu('progress'), async (req, res) => {
  const range = String(req.query.range ?? '30d');
  const items = await getGantt(range);
  ok(res, { items, total: items.length });
});
