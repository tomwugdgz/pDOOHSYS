import { Router } from 'express';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { emptyPage } from '../services/skeleton.service';

export const mapRoutes = Router();
mapRoutes.use(authMiddleware);

mapRoutes.get('/points', requireMenu('map'), (_req, res) => {
  ok(res, emptyPage('map', '作战地图'));
});
