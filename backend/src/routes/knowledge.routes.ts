import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const knowledgeRoutes = Router();
knowledgeRoutes.use(authMiddleware);

knowledgeRoutes.get('/search', requireMenu('knowledge'), (req, res) => {
  const _q = String(req.query.q ?? '');
  const r = emptyPage('knowledge', '公司知识库');
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (r as any).query = _q;
  ok(res, r);
});
