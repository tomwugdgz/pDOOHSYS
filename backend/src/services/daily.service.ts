import { getDb } from '../db/sqlite';

export interface DailyReport {
  id: number;
  userId: number;
  userName: string;
  date: string;
  content: string;
  aiSummary: string | null;
  createdAt: string;
}

export function list(userId?: number, date?: string): DailyReport[] {
  const db = getDb();
  const wheres: string[] = [];
  const params: unknown[] = [];
  if (userId !== undefined) { wheres.push('dr.user_id = ?'); params.push(userId); }
  if (date) { wheres.push('dr.date = ?'); params.push(date); }
  const where = wheres.length ? `WHERE ${wheres.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT dr.id, dr.user_id, dr.date, dr.content, dr.ai_summary, dr.created_at, u.display_name as user_name
       FROM daily_reports dr JOIN users u ON u.id = dr.user_id
       ${where} ORDER BY dr.date DESC, dr.id DESC LIMIT 100`,
    )
    .all(...params) as Array<{ id: number; user_id: number; date: string; content: string; ai_summary: string | null; created_at: string; user_name: string }>;
  return rows.map((r) => ({
    id: r.id,
    userId: r.user_id,
    userName: r.user_name,
    date: r.date,
    content: r.content,
    aiSummary: r.ai_summary,
    createdAt: r.created_at,
  }));
}

export function submit(userId: number, date: string, content: string): DailyReport {
  const db = getDb();
  // upsert
  const exist = db.prepare('SELECT id FROM daily_reports WHERE user_id = ? AND date = ?').get(userId, date) as { id: number } | undefined;
  if (exist) {
    db.prepare('UPDATE daily_reports SET content = ?, ai_summary = NULL WHERE id = ?').run(content, exist.id);
  } else {
    db.prepare('INSERT INTO daily_reports (user_id, date, content) VALUES (?, ?, ?)').run(userId, date, content);
  }
  const row = list(userId, date).find((r) => r.userId === userId && r.date === date);
  if (!row) throw new Error('提交失败');
  return row;
}

/**
 * 团队日报汇总（按日期）
 */
export function summarize(date: string): { date: string; count: number; summary: string } {
  const rows = list(undefined, date);
  if (rows.length === 0) {
    return { date, count: 0, summary: '当日无日报' };
  }
  const lines = rows.map((r) => `· ${r.userName}：${r.content.slice(0, 60)}`);
  const summary = `【${date}】共 ${rows.length} 人提交。\n${lines.join('\n')}\n\n关键趋势：${
    rows.length >= 3 ? '团队当日执行节奏稳定' : '参与度待提升'
  }。`;
  return { date, count: rows.length, summary };
}
