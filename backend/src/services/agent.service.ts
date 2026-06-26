import { AllAgents, Pdooh, Tom, Roi, Compete } from '../agents';
import { getDb } from '../db/sqlite';
import { logger } from '../utils/logger';

export interface AgentHealthVO {
  id: string;
  displayName: string;
  online: boolean;
  status: 'up' | 'down' | 'degraded';
  latencyMs: number;
  message: string;
  checkedAt: string;
}

export async function checkAll(): Promise<AgentHealthVO[]> {
  const results: AgentHealthVO[] = [];
  const db = getDb();
  const insertStmt = db.prepare(
    'INSERT INTO agent_health (agent_id, status, latency_ms, message) VALUES (?, ?, ?, ?)',
  );

  const checked = await Promise.all(AllAgents.map(async (a) => {
    const h = await a.health();
    return { id: a.id, displayName: a.displayName, h };
  }));

  const tx = db.transaction(() => {
    for (const { id, displayName, h } of checked) {
      const vo: AgentHealthVO = {
        id,
        displayName,
        online: h.online,
        status: h.status,
        latencyMs: h.latencyMs,
        message: h.message,
        checkedAt: h.checkedAt,
      };
      results.push(vo);
      insertStmt.run(id, h.status, h.latencyMs, h.message);
    }
  });
  tx();

  logger.debug({ agents: results.map((r) => r.id + ':' + r.status) }, 'agent.checkAll.done');
  return results;
}

export async function getLatestHealth(): Promise<{ latest: AgentHealthVO[]; history: AgentHealthVO[] }> {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT agent_id, status, latency_ms, message, checked_at FROM agent_health
       WHERE id IN (SELECT MAX(id) FROM agent_health GROUP BY agent_id)
       ORDER BY agent_id`,
    )
    .all() as Array<{ agent_id: string; status: string; latency_ms: number; message: string; checked_at: string }>;
  const displayMap: Record<string, string> = {
    PdoohAgent: Pdooh.displayName,
    TomAgent: Tom.displayName,
    RoiAgent: Roi.displayName,
    CompeteAgent: Compete.displayName,
  };
  const latest: AgentHealthVO[] = rows.map((r) => ({
    id: r.agent_id,
    displayName: displayMap[r.agent_id] ?? r.agent_id,
    online: r.status === 'up',
    status: r.status as AgentHealthVO['status'],
    latencyMs: r.latency_ms ?? 0,
    message: r.message ?? '',
    checkedAt: r.checked_at,
  }));

  // 最近 30 分钟历史（按 Agent 分组，最多 60 条）
  const historyRows = db
    .prepare(
      `SELECT agent_id, status, latency_ms, message, checked_at FROM agent_health
       WHERE checked_at >= datetime('now','-30 minutes')
       ORDER BY checked_at DESC LIMIT 60`,
    )
    .all() as Array<{ agent_id: string; status: string; latency_ms: number; message: string; checked_at: string }>;
  const history: AgentHealthVO[] = historyRows.map((r) => ({
    id: r.agent_id,
    displayName: displayMap[r.agent_id] ?? r.agent_id,
    online: r.status === 'up',
    status: r.status as AgentHealthVO['status'],
    latencyMs: r.latency_ms ?? 0,
    message: r.message ?? '',
    checkedAt: r.checked_at,
  }));

  return { latest, history };
}

export async function restart(id: string): Promise<{ ok: boolean; message: string }> {
  const map: Record<string, () => Promise<{ ok: boolean; message: string }>> = {
    PdoohAgent: () => Pdooh.restart(),
    TomAgent: () => Tom.restart(),
    RoiAgent: () => Roi.restart(),
    CompeteAgent: () => Compete.restart(),
  };
  const fn = map[id];
  if (!fn) throw new Error(`未知 Agent: ${id}`);
  return fn();
}
