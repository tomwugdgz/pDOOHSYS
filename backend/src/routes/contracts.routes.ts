import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const contractsRoutes = Router();
contractsRoutes.use(authMiddleware);

contractsRoutes.get('/list', requireMenu('contracts'), (_req, res) => {
  ok(res, emptyPage('contracts', '合同兑现'));
});
