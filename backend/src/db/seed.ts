import { getDb } from './sqlite';
import { hashPassword } from '../utils/crypto';
import { logger } from '../utils/logger';

const SEED_USERS = [
  { username: 'admin',  role: 'admin', display_name: '系统管理员', password: '123456' },
  { username: 'boss',   role: 'boss',  display_name: 'Tom',         password: '123456' },
  { username: 'sales01',role: 'sales', display_name: '销售-小王',   password: '123456' },
  { username: 'cs01',   role: 'cs',    display_name: '客服-小李',   password: '123456' },
  { username: 'ops01',  role: 'ops',   display_name: '运营-小张',   password: '123456' },
  { username: 'rd01',   role: 'rd',    display_name: '研发-小陈',   password: '123456' },
] as const;

const SEED_DAILY = [
  { user: 'boss',   date: addDays(-1), content: '与 3 家客户电话沟通 / 审了 5 个素材 / 准备明天的销售例会' },
  { user: 'boss',   date: addDays(0),  content: '上午：广州比亚迪方案敲定 / 下午：深圳小鹏竞品复盘 / 晚上：审核合同' },
  { user: 'sales01',date: addDays(-1), content: '拜访麦当劳华南区 2 次 / 提交比亚迪方案 v2 / 跟进 5 条线索' },
  { user: 'sales01',date: addDays(0),  content: '上午：与瑞幸咖啡张总开会对接 / 下午：报备下周 3 个点位 / 晚上：日报' },
  { user: 'cs01',   date: addDays(-1), content: '处理工单 12 条 / 客户回访 8 个 / 输出常见问题 5 条给知识库' },
  { user: 'ops01',  date: addDays(-1), content: '广州 12 个新点位上线 / 智能屏素材轮换 30 块 / 修复电梯框架数据' },
  { user: 'rd01',   date: addDays(-1), content: '把 22 个 pDOOH 工具接入 BFF / 写 4 Agent 健康检查 cron / 修 3 个 TS 错误' },
] as const;

const SEED_APPROVALS: Array<{ type: string; ref_id: string; requester: string; status: 'pending' | 'approved' | 'rejected'; comment: string; approver?: string }> = [
  { type: 'contract', ref_id: 'CMP-001', requester: 'sales01', status: 'pending',  comment: '比亚迪华南 30 万合同，待审' },
  { type: 'creative', ref_id: 'CR-007',  requester: 'ops01',   status: 'pending',  comment: '智能屏 30 秒视频 v3' },
  { type: 'campaign', ref_id: 'CMP-002', requester: 'sales01', status: 'approved', comment: '麦当劳新品 7 月投放', approver: 'boss' },
];

function addDays(delta: number): string {
  const d = new Date();
  d.setDate(d.getDate() + delta);
  return d.toISOString().slice(0, 10);
}

export async function runSeed(): Promise<void> {
  const db = getDb();

  const userCount = (db.prepare('SELECT COUNT(*) as cnt FROM users').get() as { cnt: number }).cnt;
  if (userCount > 0) {
    logger.info({ userCount }, 'db.seed.skipped');
    return;
  }

  const insertUser = db.prepare(
    'INSERT INTO users (username, password_hash, role, display_name) VALUES (?, ?, ?, ?)',
  );
  const insertDaily = db.prepare(
    'INSERT INTO daily_reports (user_id, date, content) VALUES (?, ?, ?)',
  );
  const insertApproval = db.prepare(
    'INSERT INTO approvals (type, ref_id, status, requester_id, approver_id, comment, decided_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
  );

  const userIdMap = new Map<string, number>();
  const tx = db.transaction(() => {
    for (const u of SEED_USERS) {
      const r = insertUser.run(u.username, hashPassword(u.password), u.role, u.display_name);
      userIdMap.set(u.username, Number(r.lastInsertRowid));
    }
    for (const d of SEED_DAILY) {
      const uid = userIdMap.get(d.user);
      if (!uid) continue;
      insertDaily.run(uid, d.date, d.content);
    }
    for (const a of SEED_APPROVALS) {
      const rid = userIdMap.get(a.requester);
      const aid = a.approver ? userIdMap.get(a.approver) : null;
      if (!rid) continue;
      const decidedAt = a.status === 'pending' ? null : new Date().toISOString();
      insertApproval.run(a.type, a.ref_id, a.status, rid, aid, a.comment, decidedAt);
    }
  });
  tx();

  logger.info({ users: SEED_USERS.length, dailys: SEED_DAILY.length, approvals: SEED_APPROVALS.length }, 'db.seed.done');
}

if (require.main === module) {
  void runSeed().then(() => process.exit(0));
}
