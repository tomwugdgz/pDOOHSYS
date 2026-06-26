import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { askQuestion, getHistory } from '../services/decision.service';

export const decisionRoutes = Router();
decisionRoutes.use(authMiddleware);

const askSchema = z.object({ question: z.string().min(2).max(500) });

decisionRoutes.post('/ask', requireMenu('decision'), async (req, res) => {
  const { question } = askSchema.parse(req.body);
  const out = await askQuestion(question, req.user!.id);
  ok(res, out);
});

decisionRoutes.get('/history', requireMenu('decision'), (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 20);
  const r = getHistory(req.user!.id, page, limit);
  ok(res, r);
});
