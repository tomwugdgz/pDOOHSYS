import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware } from '../middleware/auth';
import { requireMenu } from '../middleware/rbac';
import { ok } from '../utils/response';
import { getLatestHealth, restart, checkAll } from '../services/agent.service';
import { Pdooh, Tom, Roi, Compete, PdoohAgent } from '../agents';
import { logger } from '../utils/logger';

export const agentRoutes = Router();
agentRoutes.use(authMiddleware);

agentRoutes.get('/health', requireMenu('agent'), async (_req, res) => {
  const r = await getLatestHealth();
  ok(res, r);
});

agentRoutes.post('/restart/:id', requireMenu('agent'), async (req, res) => {
  const { id } = req.params;
  const r = await restart(id);
  ok(res, r);
});

agentRoutes.post('/check-now', requireMenu('agent'), async (_req, res) => {
  const r = await checkAll();
  ok(res, r);
});

/**
 * 通用 Agent call 路由（4 Agent 透传）
 *   POST /api/agent/pdooh/call
 *   POST /api/agent/tom/call
 *   POST /api/agent/roi/call
 *   POST /api/agent/compete/call
 */
const callSchema = z.object({
  tool: z.string().optional(),  // pdooh 用
  path: z.string().optional(),  // 透传 path
  arguments: z.record(z.unknown()).optional(),
  body: z.unknown().optional(),
});

function getAgent(id: string) {
  switch (id) {
    case 'pdooh':   return Pdooh;
    case 'tom':     return Tom;
    case 'roi':     return Roi;
    case 'compete': return Compete;
    default: throw new Error(`Unknown agent: ${id}`);
  }
}

agentRoutes.post('/:id/call', requireMenu('agent'), async (req, res) => {
  const { id } = req.params;
  const body = callSchema.parse(req.body);
  const agent = getAgent(id);
  try {
    if (id === 'pdooh') {
      const data = await (agent as PdoohAgent).callTool(body.tool ?? '', body.arguments ?? {});
      ok(res, { agent: agent.id, data });
      return;
    }
    // 其他 Agent 由 path + body 透传
    if (!body.path) {
      throw new Error('path is required for non-pdooh agent');
    }
    // 简化：默认 POST
    const data = await (agent as unknown as { post: <T>(p: string, b: unknown) => Promise<T> }).post(body.path, body.body ?? {});
    ok(res, { agent: agent.id, data });
  } catch (e) {
    logger.error({ err: e, agent: id }, 'agent.call.fail');
    throw e;
  }
});
