import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const creativeRoutes = Router();
creativeRoutes.use(authMiddleware);

creativeRoutes.get('/templates', requireMenu('creative'), (_req, res) => {
  ok(res, emptyPage('creative', '素材生产'));
});
