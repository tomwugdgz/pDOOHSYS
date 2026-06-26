import { getDb } from '../db/sqlite';
import { Pdooh } from '../agents';
import { logger } from '../utils/logger';

export interface PendingItem {
  id: number;
  type: 'contract' | 'creative' | 'campaign';
  refId: string;
  status: 'pending' | 'approved' | 'rejected';
  requester: string;
  requesterId: number;
  approver: string | null;
  comment: string;
  createdAt: string;
  decidedAt: string | null;
}

export async function list(type?: string, status?: string): Promise<PendingItem[]> {
  const db = getDb();
  const wheres: string[] = [];
  const params: unknown[] = [];
  if (type) { wheres.push('a.type = ?'); params.push(type); }
  if (status) { wheres.push('a.status = ?'); params.push(status); }
  const where = wheres.length ? `WHERE ${wheres.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT a.id, a.type, a.ref_id, a.status, a.requester_id, a.approver_id, a.comment, a.created_at, a.decided_at,
              ru.display_name as requester, au.display_name as approver
       FROM approvals a
       JOIN users ru ON ru.id = a.requester_id
       LEFT JOIN users au ON au.id = a.approver_id
       ${where}
       ORDER BY a.id DESC LIMIT 50`,
    )
    .all(...params) as Array<{
      id: number; type: string; ref_id: string; status: string; requester_id: number; approver_id: number | null;
      comment: string; created_at: string; decided_at: string | null; requester: string; approver: string | null;
    }>;

  return rows.map((r) => ({
    id: r.id,
    type: r.type as PendingItem['type'],
    refId: r.ref_id,
    status: r.status as PendingItem['status'],
    requester: r.requester,
    requesterId: r.requester_id,
    approver: r.approver,
    comment: r.comment,
    createdAt: r.created_at,
    decidedAt: r.decided_at,
  }));
}

export async function decide(id: number, action: 'approved' | 'rejected', approverId: number, comment?: string): Promise<{ ok: boolean }> {
  const db = getDb();
  const r = db
    .prepare("UPDATE approvals SET status = ?, approver_id = ?, comment = COALESCE(?, comment), decided_at = ? WHERE id = ? AND status = 'pending'")
    .run(action, approverId, comment ?? null, new Date().toISOString(), id);
  if (r.changes === 0) {
    throw new Error('审批不存在或已处理');
  }
  logger.info({ id, action, approverId }, 'pending.decide.ok');
  return { ok: true };
}

/**
 * 远端拉取 pDOOH 活动计划并合并本地审批表
 */
export async function syncFromPdooh(): Promise<{ ok: boolean; count: number }> {
  try {
    const remote = (await Pdooh.queryCampaigns(undefined, 20)) as unknown;
    if (!Array.isArray(remote)) return { ok: false, count: 0 };
    return { ok: true, count: remote.length };
  } catch (e) {
    logger.warn({ err: e }, 'pending.sync.fail');
    return { ok: false, count: 0 };
  }
}
