import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const serviceRoutes = Router();
serviceRoutes.use(authMiddleware);

serviceRoutes.get('/tickets', requireMenu('service'), (_req, res) => {
  ok(res, emptyPage('service', '客服服务'));
});
