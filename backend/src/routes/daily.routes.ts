import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { list, submit, summarize } from '../services/daily.service';

export const dailyRoutes = Router();
dailyRoutes.use(authMiddleware);

dailyRoutes.get('/list', requireMenu('daily'), (req, res) => {
  const userId = req.query.userId ? Number(req.query.userId) : undefined;
  const date = req.query.date ? String(req.query.date) : undefined;
  const items = list(userId, date);
  ok(res, { items, total: items.length });
});

const submitSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  content: z.string().min(3).max(2000),
});

dailyRoutes.post('/submit', requireMenu('daily'), (req, res) => {
  const body = submitSchema.parse(req.body);
  const r = submit(req.user!.id, body.date, body.content);
  ok(res, r, '日报已提交');
});

dailyRoutes.get('/team', requireMenu('daily'), (req, res) => {
  const date = String(req.query.date ?? new Date().toISOString().slice(0, 10));
  const r = summarize(date);
  ok(res, r);
});
