import { AllAgents } from '../agents';
import { getDb } from '../db/sqlite';
import { logger } from '../utils/logger';

export interface KPICard {
  key: string;
  label: string;
  value: string | number;
  delta?: string;
  color: string;
  icon: string;
}

export interface ActivityItem {
  id: number;
  type: string;
  text: string;
  user: string;
  at: string;
}

export async function getSummary(): Promise<{
  kpi: KPICard[];
  recent: ActivityItem[];
  agentStatus: Array<{ id: string; status: string; latencyMs: number }>;
}> {
  const db = getDb();

  // KPI 1: 在线 Agent 数
  const healthRows = db
    .prepare(
      "SELECT agent_id, status FROM agent_health WHERE id IN (SELECT MAX(id) FROM agent_health GROUP BY agent_id)",
    )
    .all() as Array<{ agent_id: string; status: string }>;
  const onlineCount = healthRows.filter((r) => r.status === 'up').length;

  // KPI 2: 待审批
  const pending = (db.prepare("SELECT COUNT(*) as cnt FROM approvals WHERE status = 'pending'").get() as { cnt: number }).cnt;

  // KPI 3: 今日日报提交数
  const today = new Date().toISOString().slice(0, 10);
  const todayReports = (db
    .prepare('SELECT COUNT(*) as cnt FROM daily_reports WHERE date = ?')
    .get(today) as { cnt: number }).cnt;

  // KPI 4: 今日 AI 提问
  const aiToday = (db
    .prepare("SELECT COUNT(*) as cnt FROM ai_decisions WHERE date(created_at) = ?")
    .get(today) as { cnt: number }).cnt;

  const kpi: KPICard[] = [
    { key: 'agents',     label: '在线 Agent',   value: `${onlineCount}/4`, color: '#4a90d9', icon: 'SmartToy' },
    { key: 'pending',    label: '待审批',       value: pending,           color: '#7b68ee', icon: 'HourglassTop' },
    { key: 'daily',      label: '今日日报',     value: todayReports,      color: '#52c41a', icon: 'EditNote' },
    { key: 'ai',         label: '今日 AI 提问', value: aiToday,           color: '#fa8c16', icon: 'Psychology' },
  ];

  // 最近活动
  const recent: ActivityItem[] = [];

  const recentDaily = db
    .prepare(
      `SELECT dr.id, dr.content, dr.date, u.display_name as user, dr.created_at as at
       FROM daily_reports dr JOIN users u ON dr.user_id = u.id
       ORDER BY dr.id DESC LIMIT 5`,
    )
    .all() as Array<{ id: number; content: string; date: string; user: string; at: string }>;
  for (const r of recentDaily) {
    recent.push({ id: r.id, type: 'daily', text: `${r.date} · ${r.content}`, user: r.user, at: r.at });
  }

  const recentApprovals = db
    .prepare(
      `SELECT a.id, a.type, a.status, a.comment, a.created_at as at, u.display_name as user
       FROM approvals a JOIN users u ON a.requester_id = u.id
       ORDER BY a.id DESC LIMIT 5`,
    )
    .all() as Array<{ id: number; type: string; status: string; comment: string; user: string; at: string }>;
  for (const a of recentApprovals) {
    recent.push({ id: a.id, type: 'approval', text: `[${a.type}] ${a.comment} (${a.status})`, user: a.user, at: a.at });
  }

  recent.sort((a, b) => (a.at < b.at ? 1 : -1));
  const top = recent.slice(0, 8);

  // 实时 Agent 状态（直接 ping，不走 DB）
  const healths = await Promise.all(AllAgents.map(async (a) => ({ id: a.id, h: await a.health() })));
  const agentStatus = healths.map(({ id, h }) => ({ id, status: h.status, latencyMs: h.latencyMs }));

  logger.debug({ onlineCount, pending, todayReports, aiToday }, 'dashboard.summary');
  return { kpi, recent: top, agentStatus };
}
