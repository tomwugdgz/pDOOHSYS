# AIpDOOH Backend

> Node.js 20 + Express + TypeScript + better-sqlite3

## 启动

```bash
# 1. 安装依赖
npm install

# 2. 复制环境变量
cp .env.example .env

# 3. 自动建表 + 种子数据
npm run migrate
npm run seed

# 4. 启动（热重载）
npm run dev
```

服务跑在 `http://localhost:3001`。

## 端点速查

### 健康检查
- `GET /health`

### 鉴权
- `POST /api/auth/login` - `{username, password}` → `{token, user}`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/auth/refresh`

### 核心 8 页
- `GET /api/dashboard/summary` - KPI 卡片 + 最近活动
- `POST /api/decision/ask` - `{question}` → AI 蒸馏结果
- `GET /api/decision/history?page=&limit=`
- `GET /api/sales/funnel?period=`
- `GET /api/sales/leaderboard?period=`
- `GET /api/messages/pending?limit=`
- `POST /api/messages/generate-reply` - `{customerId, context}`
- `GET /api/pending/list?type=&status=`
- `POST /api/pending/decide` - `{id, action, comment}`
- `POST /api/pending/sync` - 远端 pDOOH 同步
- `GET /api/progress/gantt?range=`
- `GET /api/agent/health`
- `POST /api/agent/restart/:id`
- `POST /api/agent/check-now`
- `POST /api/agent/:id/call` - 通用透传
- `GET /api/daily/list?userId=&date=`
- `POST /api/daily/submit` - `{date, content}`
- `GET /api/daily/team?date=`

### 预留 8 页（空状态 + 接入指南）
- `GET /api/map/points`
- `GET /api/community/stats`
- `GET /api/contracts/list`
- `GET /api/creative/templates`
- `GET /api/service/tickets`
- `GET /api/knowledge/search?q=`
- `GET /api/rd/backlog`
- `GET /api/data/sources`

## 4 Agent 端口

| 端口 | Agent | 用途 |
|------|-------|------|
| 5002 | PdoohAgent | 22 个 pDOOH 工具 |
| 5003 | TomAgent | CPM 方案 |
| 5004 | RoiAgent | ROI 三场景 |
| 5005 | CompeteAgent | 竞品监控 |

所有 Agent 由 `BaseAgent` 统一封装，详情见 [VERIFY.md](../VERIFY.md)。

## 目录结构

```
src/
├── server.ts             # 入口
├── app.ts                # Express 装配
├── config/               # env + constants
├── middleware/           # auth / rbac / error / logger
├── routes/               # 16 业务路由
├── agents/               # BaseAgent + 4 子类
├── services/             # 业务逻辑
├── db/                   # sqlite / migrate / seed / pgAdapter
├── utils/                # jwt / crypto / logger / response
├── jobs/                 # node-cron 健康轮询
└── types/                # Express 类型扩展
```

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 开发热重载 |
| `npm run build` | 编译到 `dist/` |
| `npm start` | 跑编译后的代码 |
| `npm run migrate` | 自动建表 |
| `npm run seed` | 种子数据 |
| `npm test` | Vitest |
