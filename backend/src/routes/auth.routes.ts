import { Router } from 'express';
import { z } from 'zod';
import { ok } from '../utils/response';
import { login, logout, me, refresh } from '../services/auth.service';
import { authMiddleware } from '../middleware/auth';
import { AppError } from '../middleware/error';
import { ERROR_CODES } from '../config/constants';

export const authRoutes = Router();

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

authRoutes.post('/login', (req, res) => {
  const body = loginSchema.parse(req.body);
  try {
    const r = login(body);
    ok(res, r, '登录成功');
  } catch (e) {
    const err = e as Error;
    throw new AppError(ERROR_CODES.UNAUTHORIZED, err.message, 401);
  }
});

authRoutes.post('/logout', authMiddleware, (req, res) => {
  const token = req.headers.authorization!.slice(7);
  logout(token);
  ok(res, { ok: true }, '已退出');
});

authRoutes.get('/me', authMiddleware, (req, res) => {
  const token = req.headers.authorization!.slice(7);
  const user = me(token);
  ok(res, user);
});

authRoutes.post('/refresh', (req, res) => {
  const { refreshToken } = z.object({ refreshToken: z.string() }).parse(req.body);
  try {
    const r = refresh(refreshToken);
    ok(res, r, '续签成功');
  } catch (e) {
    const err = e as Error;
    throw new AppError(ERROR_CODES.UNAUTHORIZED, err.message, 401);
  }
});
