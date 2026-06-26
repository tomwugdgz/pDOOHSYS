import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const rdRoutes = Router();
rdRoutes.use(authMiddleware);

rdRoutes.get('/backlog', requireMenu('rd'), (_req, res) => {
  ok(res, emptyPage('rd', '产品研发'));
});
