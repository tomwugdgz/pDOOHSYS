import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { getPending, generateReply } from '../services/messages.service';

export const messagesRoutes = Router();
messagesRoutes.use(authMiddleware);

messagesRoutes.get('/pending', requireMenu('messages'), async (req, res) => {
  const limit = Number(req.query.limit ?? 20);
  const r = await getPending(limit);
  ok(res, { items: r, total: r.length });
});

const replySchema = z.object({ customerId: z.string(), context: z.string().optional() });

messagesRoutes.post('/generate-reply', requireMenu('messages'), (req, res) => {
  const body = replySchema.parse(req.body);
  const r = generateReply(body.customerId, body.context ?? '');
  ok(res, r);
});
