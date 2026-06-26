import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { list, decide, syncFromPdooh } from '../services/pending.service';

export const pendingRoutes = Router();
pendingRoutes.use(authMiddleware);

pendingRoutes.get('/list', requireMenu('pending'), async (req, res) => {
  const type = req.query.type ? String(req.query.type) : undefined;
  const status = req.query.status ? String(req.query.status) : undefined;
  const items = await list(type, status);
  ok(res, { items, total: items.length });
});

const decideSchema = z.object({
  id: z.number().int().positive(),
  action: z.enum(['approved', 'rejected']),
  comment: z.string().optional(),
});

pendingRoutes.post('/decide', requireMenu('pending'), async (req, res) => {
  const body = decideSchema.parse(req.body);
  const r = await decide(body.id, body.action, req.user!.id, body.comment);
  ok(res, r);
});

pendingRoutes.post('/sync', requireMenu('pending'), async (_req, res) => {
  const r = await syncFromPdooh();
  ok(res, r);
});
