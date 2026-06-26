import { ask, DecisionOutput } from './ai.service';
import { getDb } from '../db/sqlite';

export async function askQuestion(question: string, userId: number): Promise<DecisionOutput> {
  return ask(question, userId);
}

export function getHistory(userId: number, page = 1, limit = 20) {
  const db = getDb();
  const offset = (page - 1) * limit;
  const rows = db
    .prepare(
      'SELECT id, question, routed_agents, answer_json, created_at FROM ai_decisions WHERE user_id = ? ORDER BY id DESC LIMIT ? OFFSET ?',
    )
    .all(userId, limit, offset) as Array<{ id: number; question: string; routed_agents: string; answer_json: string; created_at: string }>;
  const total = (db.prepare('SELECT COUNT(*) as cnt FROM ai_decisions WHERE user_id = ?').get(userId) as { cnt: number }).cnt;
  return {
    total,
    page,
    limit,
    items: rows.map((r) => ({
      id: r.id,
      question: r.question,
      routedAgents: JSON.parse(r.routed_agents),
      answer: JSON.parse(r.answer_json),
      createdAt: r.created_at,
    })),
  };
}
