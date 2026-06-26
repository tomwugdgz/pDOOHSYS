# AIpDOOH - 智能户外广告管理系统

> 把户外广告公司的"管理 / 开会 / 日常 / 客户方案"全流程数据化，AI 蒸馏可视化决策。

[![Demo](https://img.shields.io/badge/Demo-duckwolf.cn%2Faic.html-blue)](http://duckwolf.cn/aic.html)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20+-brightgreen.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org/)

---

## 📌 项目简介

AIpDOOH 是一款面向户外广告公司的全栈智能管理系统，集成 **4 个 AI Agent**、**RBAC 权限控制**、**数据驱动 AI 对话**，覆盖从客户咨询到投放决策的全流程。

核心特色：
- **数据驱动 AI 决策**：用户提问 → 意图识别 → 调用 pDOOH 工具获取真实数据 → DeepSeek 基于数据回答
- **4 Agent 架构**：pDOOH MCP Server + Tom 方案 Agent + ROI Agent + 竞品 Agent，每 60 秒健康检查
- **RBAC 权限**：6 角色（admin / boss / sales01 / cs01 / ops01 / rd01），菜单级 + 数据级权限控制
- **16 功能菜单**：覆盖管理、开会、日常、客户方案全流程

## 🖥️ 在线 Demo

访问完整功能演示页面：[duckwolf.cn/aic.html](http://duckwolf.cn/aic.html)

## 🏗️ 架构概览

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (Vite + React)                │
│  AppShell │ Dashboard │ Decision │ Sales │ Knowledge │ ...  │
└────────────────────┬────────────────────────────────────────┘
                     │  Axios + JWT Interceptor
┌────────────────────▼────────────────────────────────────────┐
│                    Backend (Express + SQLite)               │
│  Auth │ RBAC │ Decision │ Agent Health │ Report │ Schedule  │
└──┬──────────┬───────────┬───────────┬──────────────────────┘
   │          │           │           │
   ▼          ▼           ▼           ▼
  5002       5003        5004        5005
  pDOOH     Tom Agent   ROI Agent  Compete Agent
  MCP Server            (3场景)     (竞品监控)
```

### 数据驱动 AI 对话流程

```
用户提问
  ↓
extractEntities(message) → 意图识别（city / budget / category / brand）
  ↓
routeToTools(intent) → 工具路由（22 个 pDOOH 工具映射）
  ↓
PdoohAgent.callTool(toolName, args) → 调用真实 MCP 端点
  ↓
DeepSeek Chat Completion → 基于真实数据生成回答
```

## 🛠️ 技术栈

### 前端
- **框架**：React 18 + TypeScript
- **构建**：Vite 5
- **UI**：MUI v5 + Tailwind CSS（苹果风格设计）
- **状态管理**：Zustand
- **数据获取**：TanStack React Query
- **路由**：React Router v6
- **HTTP**：Axios + JWT 拦截器

### 后端
- **运行时**：Node.js 20 + Express
- **语言**：TypeScript
- **数据库**：SQLite (better-sqlite3)
- **认证**：JWT + bcrypt
- **AI 集成**：DeepSeek API
- **定时任务**：node-cron（Agent 健康检查）
- **日志**：winston

## 📁 项目结构

```
aipdooh-demo/
├── backend/                  # 后端服务
│   ├── src/
│   │   ├── agents/           # 4 Agent 封装
│   │   │   ├── BaseAgent.ts  # 统一超时/重试/降级抽象
│   │   │   ├── PdoohAgent.ts # pDOOH MCP 22 工具调用
│   │   │   ├── TomAgent.ts   # Tom 方案/CPM Agent
│   │   │   ├── RoiAgent.ts   # ROI 三场景 Agent
│   │   │   └── CompeteAgent.ts # 竞品监控 Agent
│   │   ├── config/           # 配置管理
│   │   ├── db/               # 数据库 Schema + Seed
│   │   ├── middleware/       # RBAC + 错误处理
│   │   ├── routes/           # API 路由
│   │   └── services/         # 业务逻辑（AI Decision 等）
│   ├── .env                  # 环境变量（需配置 DeepSeek Key）
│   └── package.json
├── frontend/                 # 前端应用
│   ├── src/
│   │   ├── api/              # API 客户端
│   │   ├── components/       # 通用组件（AppShell 等）
│   │   ├── pages/            # 页面组件（16 菜单对应）
│   │   ├── store/            # Zustand 状态管理
│   │   └── App.tsx           # 路由配置
│   └── package.json
└── README.md
```

## 🚀 快速开始

### 前置条件

- Node.js >= 20
- npm 或 yarn

### 1. 克隆项目

```bash
git clone https://github.com/tomwugdgz/aipdooh.git
cd aipdooh
```

### 2. 后端配置

```bash
cd backend

# 安装依赖
npm install

# 配置环境变量（复制示例并填入你的 DeepSeek API Key）
cp .env.example .env   # 如果没有 .env.example，直接编辑 .env
# 编辑 backend/.env，将 DEEPSEEK_API_KEY 替换为你的真实 Key
```

### 3. 前端配置

```bash
cd frontend
npm install
```

### 4. 启动服务

**启动后端**（默认端口 3001）：
```bash
cd backend
npm run dev
```

**启动前端**（默认端口 5173）：
```bash
cd frontend
npm run dev
```

打开浏览器访问 `http://localhost:5173`

## 🔑 Demo 账号

| 用户名 | 密码 | 角色 | 权限范围 |
|--------|------|------|----------|
| `admin` | `123456` | 系统管理员 | 全功能 + 用户管理 |
| `boss` | `123456` | 老板 | 全局数据查看 + AI 决策 |
| `sales01` | `123456` | 销售 | 客户管理 + 方案生成 |
| `cs01` | `123456` | 客服 | 客户跟进 + 工单处理 |
| `ops01` | `123456` | 运营 | 投放管理 + 数据分析 |
| `rd01` | `123456` | 研发 | 系统配置 + 监控 |

## 📋 功能清单（16 菜单）

### 管理（4 项）
- 仪表盘（Dashboard）- 4 KPI 卡片 + 实时活动流
- 用户管理 - RBAC 角色权限
- 投放管理 - 方案创建 + 进度追踪
- 系统设置 - 全局配置

### 开会（3 项）
- 待审批（Pending）- 方案审批流
- 进度追踪（Progress）- 项目进度看板
- 会议记录 - AI 纪要生成

### 日常（5 项）
- 客户管理 - CRM 客户列表
- 销售报表 - 业绩数据可视化
- 知识库 - 行业资料 + 投放案例
- 客服工单 - 客户问题跟踪
- AI 决策助手 - 数据驱动对话（核心功能）

### 客户方案（4 项）
- 方案生成 - AI 辅助方案起草
- 竞品分析 - 竞品 Agent 驱动
- ROI 评估 - 三场景 ROI 计算
- 方案导出 - PDF/Excel 导出

## 🤖 AI Agent 架构

### 4 个核心 Agent

| Agent | 端口 | 功能 | 健康检查 |
|-------|------|------|----------|
| **pDOOH MCP** | 5002 | 22 个户外广告工具（资源查询/ROI 计算/投放策略） | ✅ 每 60s |
| **Tom Agent** | 5003 | 方案生成 + CPM 计算 | ✅ 每 60s |
| **ROI Agent** | 5004 | 三场景 ROI 评估（日化/餐饮/快消） | ✅ 每 60s |
| **Compete Agent** | 5005 | 竞品监控 + 分析报告 | ✅ 每 60s |

### 三级降级策略

1. **DeepSeek 正常** → 基于真实数据回答
2. **DeepSeek 失败** → 规则路由 fallback（extractEntities + 模板拼接）
3. **Agent 不可用** → 静态模板回复（标注"AI 不可用，返回基础信息"）

## 🔒 安全注意事项

- `.env` 文件已加入 `.gitignore`，不会被提交到 Git
- **部署前必须修改**：
  - `JWT_SECRET`（生产环境使用强随机字符串）
  - `DEEPSEEK_API_KEY`（填入你的真实 Key）
  - `BCRYPT_ROUNDS`（生产环境建议 ≥ 12）
- Demo 账号密码仅供开发测试，生产环境需重新配置

## 📝 数据库 Schema

7 张核心表：

| 表名 | 说明 |
|------|------|
| `users` | 用户表（RBAC） |
| `sessions` | 会话表（JWT 管理） |
| `daily_reports` | 日报表 |
| `approvals` | 审批表 |
| `agent_health` | Agent 健康状态历史 |
| `ai_decisions` | AI 决策记录 |
| `api_cache` | pDOOH API 缓存 |

## 🌐 生产部署

### Docker 部署（推荐）

```bash
# 构建镜像
docker build -t aipdooh-backend ./backend
docker build -t aipdooh-frontend ./frontend

# 运行
docker run -d -p 3001:3001 --env-file backend/.env aipdooh-backend
docker run -d -p 5173:80 aipdooh-frontend
```

### 环境变量配置

| 变量 | 说明 | 默认值 |
|------|------|--------|
| `DEEPSEEK_API_KEY` | DeepSeek API Key（必需） | - |
| `DEEPSEEK_BASE_URL` | DeepSeek API 地址 | `https://api.deepseek.com/v1` |
| `DEEPSEEK_MODEL` | 模型名称 | `deepseek-chat` |
| `JWT_SECRET` | JWT 签名密钥 | 开发默认值 |
| `PDOOH_BASE_URL` | pDOOH MCP 地址 | `http://47.253.159.62:5002` |

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE)

## 👤 作者

- **Tom** - 广州 - 20 年户外广告经验 + 5 年 AI 研究
- **项目主页**：[duckwolf.cn/aic.html](http://duckwolf.cn/aic.html)
- **GitHub**：[tomwugdgz](https://github.com/tomwugdgz)

## 🙏 致谢

- pDOOH MCP Server 22 工具集
- DeepSeek API
- WorkBuddy AI 开发平台
- 标准 SOP 多智能体协作流程（产品经理 → 架构师 → 工程师 → QA）
