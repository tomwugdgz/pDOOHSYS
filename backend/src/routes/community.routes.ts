import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const communityRoutes = Router();
communityRoutes.use(authMiddleware);

communityRoutes.get('/stats', requireMenu('community'), (_req, res) => {
  ok(res, emptyPage('community', '社区看板'));
});
