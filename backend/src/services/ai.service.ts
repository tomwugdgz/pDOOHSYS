import { Pdooh, Tom, Roi, Compete } from '../agents';
import { PdoohAgent } from '../agents/PdoohAgent';
import { logger } from '../utils/logger';
import { deepseekConfig } from '../config/env';

// ── 数据结构 ──────────────────────────────────────────────

export interface ChartItem {
  type: 'bar' | 'line' | 'pie' | 'table';
  title: string;
  data: Array<{ name: string; value: number; [k: string]: unknown }>;
  unit?: string;
}

export interface DecisionOutput {
  question: string;
  chart: ChartItem[];
  suggestion: string;
  sources: string[];
  raw: Record<string, unknown>;
  routedAgents: string[];
  elapsedMs: number;
  model?: string;
  tokens?: number;
}

interface RouteRule {
  re: RegExp;
  agents: Array<'pdooh' | 'tom' | 'roi' | 'compete'>;
  label: string;
}

// ── DeepSeek 接口类型 ──────────────────────────────────────

interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface DeepSeekResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: DeepSeekMessage;
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// ── 原有规则路由（保留作为降级方案）───────────────────────

const ROUTE_TABLE: RouteRule[] = [
  { re: /ROI|回报|投入产出|回报率/i, agents: ['roi', 'compete'], label: 'ROI 回报' },
  { re: /方案|预算|CPM|投放|套餐|报价/i, agents: ['tom', 'pdooh'], label: '方案/投放' },
  { re: /城市|点位|屏|社区|楼盘/i, agents: ['pdooh'], label: '点位查询' },
  { re: /客户|品牌|竞品|情报|动态|对手/i, agents: ['compete', 'pdooh'], label: '客户/竞品' },
  { re: /合规|审核|广告法/i, agents: ['pdooh'], label: '合规审核' },
  { re: /人群|洞察|定向|TAG|标签/i, agents: ['pdooh'], label: '人群洞察' },
];

function pickRoute(question: string): RouteRule {
  return ROUTE_TABLE.find((r) => r.re.test(question)) ?? { re: /.*/i, agents: ['pdooh'], label: '默认' };
}

function safeExtract<T>(promise: Promise<T> | undefined, agentName: string): Promise<[string, T | null, string | null]> {
  if (!promise) return Promise.resolve([agentName, null, 'skipped']);
  return promise
    .then((data) => [agentName, data, null] as [string, T | null, string | null])
    .catch((err: Error) => [agentName, null, err.message] as [string, T | null, string | null]);
}

function buildChart(question: string, routeLabel: string, results: Record<string, unknown>): ChartItem[] {
  const charts: ChartItem[] = [];

  if (results.roi) {
    const r = results.roi as { scenarios?: Record<string, { roi: number }> };
    if (r.scenarios) {
      charts.push({
        type: 'bar',
        title: 'ROI 三场景（悲观 / 中性 / 乐观）',
        unit: '%',
        data: [
          { name: '悲观', value: Number(r.scenarios.pessimistic?.roi ?? 0) },
          { name: '中性', value: Number(r.scenarios.neutral?.roi ?? 0) },
          { name: '乐观', value: Number(r.scenarios.optimistic?.roi ?? 0) },
        ],
      });
    }
  }

  if (results.tom) {
    const t = results.tom as { plan?: { media_plan?: Array<{ name: string; budget: number; uv: number; cpm: number }> } };
    const mp = t.plan?.media_plan;
    if (mp && Array.isArray(mp)) {
      charts.push({
        type: 'pie',
        title: '媒体组合预算占比',
        unit: '元',
        data: mp.map((m) => ({ name: m.name, value: m.budget })),
      });
      charts.push({
        type: 'bar',
        title: '各媒体触达 UV 对比',
        unit: '人',
        data: mp.map((m) => ({ name: m.name, value: m.uv })),
      });
    }
  }

  if (results.pdooh) {
    const p = results.pdooh as { unit_door?: { cnt: number }; door_access?: { cnt: number }; smart_screen?: { cnt: number }; daocha?: { cnt: number } };
    if (p.unit_door || p.door_access || p.smart_screen) {
      charts.push({
        type: 'bar',
        title: '城市媒体资源（点位数量）',
        unit: '个',
        data: [
          { name: '单元门', value: Number(p.unit_door?.cnt ?? 0) },
          { name: '广告门', value: Number(p.door_access?.cnt ?? 0) },
          { name: '智能屏', value: Number(p.smart_screen?.cnt ?? 0) },
          { name: '道闸', value: Number(p.daocha?.cnt ?? 0) },
        ],
      });
    } else if (Array.isArray(p)) {
      const list = p as Array<{ 品牌名称?: string; 联系人?: string }>;
      charts.push({
        type: 'table',
        title: '客户资料（前 10 条）',
        data: list.slice(0, 10).map((c) => ({ name: c.品牌名称 ?? '-', value: 1, contact: c.联系人 ?? '' })),
      });
    }
  }

  if (results.compete) {
    const c = results.compete as { count?: number; items?: Array<{ title: string; brand: string; summary: string }> };
    if (Array.isArray(c.items)) {
      charts.push({
        type: 'table',
        title: `市场情报（${c.items.length} 条）`,
        data: c.items.slice(0, 5).map((it) => ({ name: it.title, value: 1, brand: it.brand, summary: it.summary })),
      });
    }
  }

  if (charts.length === 0) {
    charts.push({
      type: 'bar',
      title: `${routeLabel} - 数据已请求`,
      unit: '',
      data: [
        { name: '请求', value: 1 },
        { name: '响应', value: 1 },
        { name: '命中', value: results && Object.keys(results).length > 0 ? 1 : 0 },
      ],
    });
  }
  return charts;
}

function buildSuggestion(question: string, routeLabel: string, sources: string[], results: Record<string, unknown>): string {
  const ok = sources.length;
  const lines: string[] = [];
  lines.push(`识别意图：${routeLabel}。`);
  lines.push(`命中 Agent ${ok} 个：${sources.join(' / ')}。`);

  if (results.roi) {
    const r = results.roi as { scenarios?: { neutral?: { roi: number } } };
    const roiVal = r.scenarios?.neutral?.roi;
    if (typeof roiVal === 'number') lines.push(`ROI 中性场景约 ${roiVal}%，建议聚焦 ROI > 60% 的方案。`);
  }
  if (results.tom) {
    lines.push('已生成完整方案（含媒体组合 + CPM + 竞品对比），可一键导出给客户。');
  }
  if (results.pdooh) lines.push('点位数据已对齐（单元门 / 广告门 / 智能屏），可下钻到社区级。');
  if (results.compete) lines.push('竞品动态已抓取，可触发日报推送。');

  lines.push(`原始问题："${question}"`);
  return lines.join('\n');
}

// ── 原有 Agent 路由逻辑（保留为降级方案）──────────────────

async function askFallback(question: string, userId: number): Promise<DecisionOutput> {
  const start = Date.now();
  logger.info({ question, userId }, 'ai.fallback.start');

  const route = pickRoute(question);
  const agentList = route.agents;

  const isRoi = agentList.includes('roi');
  const isTom = agentList.includes('tom');
  const isPdooh = agentList.includes('pdooh');
  const isCompete = agentList.includes('compete');

  const brandMatch = question.match(/[\u4e00-\u9fa5A-Za-z0-9]{2,8}(?=(方案|投放|ROI|预算|城市))/);
  const cityMatch = question.match(/(广州|深圳|上海|北京|杭州|成都|武汉|重庆|南京|西安|东莞|佛山|苏州|长沙|郑州|青岛|合肥|宁波|福州|贵阳)/);

  const tasks: Array<Promise<[string, unknown, string | null]>> = [];

  if (isRoi) {
    tasks.push(safeExtract(Roi.calcRoi({ frames: 5000, period_weeks: 2, plan_type: 'A' }), 'RoiAgent'));
  }
  if (isTom) {
    tasks.push(
      safeExtract(
        Tom.generatePlan({
          brand: brandMatch?.[0] ?? '通用品牌',
          budget: '30万',
          city: cityMatch?.[1] ?? '广州',
        }),
        'TomAgent',
      ),
    );
  }
  if (isPdooh) {
    if (/客户|品牌/.test(question)) {
      tasks.push(safeExtract(Pdooh.queryCustomers(brandMatch?.[0], undefined, 10), 'PdoohAgent'));
    } else if (/点位|屏|资源/.test(question)) {
      tasks.push(safeExtract(Pdooh.queryCityResources(cityMatch?.[1] ?? '广州'), 'PdoohAgent'));
    } else {
      tasks.push(safeExtract(Pdooh.queryCityResources(cityMatch?.[1] ?? '广州'), 'PdoohAgent'));
    }
  }
  if (isCompete) {
    const industryMatch = question.match(/(快消|日化|汽车|科技|零售|餐饮|教育|文旅|家电|母婴|美妆|通讯|酒水|饮料)/);
    if (industryMatch) {
      tasks.push(safeExtract(Compete.intelligence(industryMatch[1], undefined, 'list'), 'CompeteAgent'));
    } else {
      tasks.push(safeExtract(Compete.intelligence(undefined, brandMatch?.[0], 'list'), 'CompeteAgent'));
    }
  }

  const settled = await Promise.all(tasks);

  const results: Record<string, unknown> = {};
  const sources: string[] = [];
  const errors: string[] = [];
  for (const [name, data, err] of settled) {
    if (data !== null) {
      results[name.replace('Agent', '').toLowerCase()] = data;
      sources.push(name);
    } else if (err) {
      errors.push(`${name}: ${err}`);
    }
  }

  const chart = buildChart(question, route.label, results);
  const suggestion = buildSuggestion(question, route.label, sources, results);
  const elapsedMs = Date.now() - start;

  const output: DecisionOutput = {
    question,
    chart,
    suggestion,
    sources,
    raw: { ...results, errors },
    routedAgents: agentList,
    elapsedMs,
    model: 'fallback-rules',
    tokens: 0,
  };

  await persistDecision(userId, question, agentList, output);

  logger.info({ sources, elapsedMs }, 'ai.fallback.done');
  return output;
}

async function persistDecision(userId: number, question: string, agents: string[], output: DecisionOutput): Promise<void> {
  try {
    const { getDb } = await import('../db/sqlite');
    const db = getDb();
    db.prepare(
      'INSERT INTO ai_decisions (user_id, question, routed_agents, answer_json) VALUES (?, ?, ?, ?)',
    ).run(userId, question, JSON.stringify(agents), JSON.stringify(output));
  } catch (e) {
    logger.warn({ err: e }, 'ai.persist.fail');
  }
}

// ── 意图识别 + 工具调度（基于真实数据）─────────────────────

interface ToolCall {
  toolName: string;
  args: Record<string, unknown>;
}

/**
 * 从用户问题中提取城市、品牌、预算等实体
 */
function extractEntities(question: string) {
  const cityMatch = question.match(/(广州|深圳|上海|北京|杭州|成都|武汉|重庆|南京|西安|东莞|佛山|苏州|长沙|郑州|青岛|合肥|宁波|福州|贵阳)/);
  const districtMatch = question.match(/(天河区|越秀区|海珠区|荔湾区|白云区|黄埔区|番禺区|花都区|南沙区|增城区|从化区)/);
  const budgetMatch = question.match(/(\d+(?:万|千|百))/);
  const brandMatch = question.match(/([\u4e00-\u9fa5A-Za-z]{2,6}(?:品牌|公司|产品))/);
  const periodMatch = question.match(/(\d+[周天月])/);
  return {
    city: cityMatch?.[1] ?? '广州',
    district: districtMatch?.[1],
    budget: budgetMatch?.[0],
    brand: brandMatch?.[1],
    period: periodMatch?.[0],
  };
}

/**
 * 根据意图路由到具体的 pDOOH 工具调用
 */
function routeToTools(question: string, entities: ReturnType<typeof extractEntities>): ToolCall[] {
  const tools: ToolCall[] = [];
  const q = question.toLowerCase();

  // 查询点位资源
  if (/屏|门禁|道闸|电梯|led|投影|点位|资源/.test(q)) {
    const city = entities.city;
    const district = entities.district;
    if (/智能屏/.test(q)) tools.push({ toolName: 'pdooh_query_screens', args: { city, district, limit: 10 } });
    if (/门禁/.test(q)) tools.push({ toolName: 'pdooh_query_access_points', args: { city, district, limit: 10 } });
    if (/单元门/.test(q)) tools.push({ toolName: 'pdooh_query_smart_frames', args: { city, district, limit: 10 } });
    if (/道闸/.test(q)) tools.push({ toolName: 'pdooh_query_daocha_points', args: { city, limit: 10 } });
    if (/led|商场/.test(q)) tools.push({ toolName: 'pdooh_query_led_points', args: { city, limit: 10 } });
    if (/电梯|框架/.test(q)) tools.push({ toolName: 'pdooh_query_elevator_frames', args: { city, limit: 10 } });
    if (/投影/.test(q)) tools.push({ toolName: 'pdooh_query_shadow_points', args: { city, limit: 10 } });
    // 兜底：城市资源统计
    if (tools.length === 0) tools.push({ toolName: 'pdooh_query_city_resources', args: { city } });
  }

  // ROI 计算
  if (/roi|回报|投入产出/.test(q)) {
    const budgetStr = entities.budget ?? '5万';
    const frames = parseInt(budgetStr) || 5;
    const multiplier = budgetStr.includes('万') ? 10000 : 1;
    const period = entities.period ?? '2周';
    const weeks = parseInt(period) || 2;
    tools.push({ toolName: 'pdooh_calc_roi', args: { category: '通用', frames: Math.floor(frames * multiplier / 30), period_weeks: weeks, media_type: 'unit_door', price_type: 'exchange' } });
  }

  // 人群画像 / 洞察
  if (/人群|画像|洞察|受众|定向/.test(q)) {
    tools.push({ toolName: 'pdooh_audience_insight', args: { product_desc: entities.brand ?? question, target_city: entities.city, budget_hint: entities.budget ? parseInt(entities.budget) * 10000 : 50000 } });
  }

  // 投放策略 / 方案 / 预算
  if (/策略|方案|投放|预算|建议|怎么投/.test(q)) {
    tools.push({ toolName: 'pdooh_query_city_resources', args: { city: entities.city } });
    tools.push({ toolName: 'pdooh_audience_insight', args: { product_desc: '户外广告', target_city: entities.city, budget_hint: entities.budget ? parseInt(entities.budget) * 10000 : 50000 } });
  }

  // 客户 / 品牌
  if (/客户|品牌|通讯录|联系/.test(q)) {
    tools.push({ toolName: 'pdooh_query_customers', args: { brand: entities.brand, limit: 20 } });
  }

  // 竞品 / 市场
  if (/竞品|对手|竞争|市场情报/.test(q)) {
    tools.push({ toolName: 'pdooh_query_city_summary', args: { limit: 20 } });
  }

  // 兜底：城市资源
  if (tools.length === 0) {
    tools.push({ toolName: 'pdooh_query_city_resources', args: { city: entities.city } });
  }

  return tools;
}

/**
 * 用真实数据增强 DeepSeek 对话
 */
async function dataDrivenAsk(question: string, userId: number): Promise<DecisionOutput> {
  const start = Date.now();
  const pdooh = new PdoohAgent();

  // 1. 提取实体 + 路由到工具
  const entities = extractEntities(question);
  const toolCalls = routeToTools(question, entities);

  // 2. 并发调用 pDOOH 工具，拿到真实数据
  const toolResults: Record<string, unknown> = {};
  const toolErrors: string[] = [];
  for (const tc of toolCalls) {
    try {
      logger.info({ tool: tc.toolName, args: tc.args }, '[DataDriven] calling pDOOH tool');
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('pDOOH tool timeout 10s')), 10000),
      );
      // 直接用 callTool 调用，不走语义化封装
      const result = await Promise.race([
        pdooh.callTool(tc.toolName, tc.args),
        timeoutPromise,
      ]);
      toolResults[tc.toolName] = result;
      logger.info({ tool: tc.toolName }, '[DataDriven] tool success');
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : String(err);
      toolErrors.push(`${tc.toolName}: ${errMsg}`);
      logger.warn({ tool: tc.toolName, err: errMsg }, '[DataDriven] tool call failed');
    }
  }

  // 3. 构建 data context（精简到 2000 字以内）
  const dataContext = Object.entries(toolResults)
    .map(([name, data]) => {
      const json = typeof data === 'string' ? data : JSON.stringify(data).slice(0, 1500);
      return `## 工具 ${name} 返回：\n${json}`;
    })
    .join('\n\n') || '（无数据返回）';

  // 4. 构建 system prompt — 包含真实数据
  const systemPrompt = `你是 AIpDOOH 智能经营助手，专注于户外广告投放数据分析。
你的回答必须基于下方提供的真实 pDOOH 数据库资源信息。
要求：专业、简洁、包含具体数字和可执行建议。
如果涉及 ROI、预算、点位推荐，请给出具体数字。
如果数据不足，诚实说明。

=== pDOOH 实时数据 ===
${dataContext}
=== 用户已提取的实体 ===
城市：${entities.city}${entities.district ? '，区域：' + entities.district : ''}${entities.budget ? '，预算：' + entities.budget : ''}${entities.brand ? '，品牌：' + entities.brand : ''}
=== 工具调用错误 ===
${toolErrors.length > 0 ? toolErrors.join('; ') : '无错误'}`;

  const messages: DeepSeekMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: question },
  ];

  // 5. 调用 DeepSeek
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000);

  try {
    const resp = await fetch(`${deepseekConfig.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${deepseekConfig.apiKey}`,
      },
      body: JSON.stringify({
        model: deepseekConfig.model,
        messages,
        temperature: 0.7,
        max_tokens: 1024,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (resp.status === 401 || resp.status === 403) {
      logger.warn({ status: resp.status }, '[DeepSeek] auth failed, falling back to data + rules');
      // 降级：用真实数据 + 模板
      return buildDataFallback(question, toolResults, toolErrors, entities);
    }
    if (resp.status >= 500) {
      logger.warn({ status: resp.status }, '[DeepSeek] server error, falling back to data + rules');
      return buildDataFallback(question, toolResults, toolErrors, entities);
    }
    if (!resp.ok) {
      logger.warn({ status: resp.status }, '[DeepSeek] unexpected error, falling back to data + rules');
      return buildDataFallback(question, toolResults, toolErrors, entities);
    }

    const data = (await resp.json()) as DeepSeekResponse;
    const aiAnswer = data.choices?.[0]?.message?.content ?? '';
    const totalTokens = data.usage?.total_tokens ?? 0;
    const elapsedMs = Date.now() - start;

    const sources = ['DeepSeek', ...Object.keys(toolResults).map((t) => `pDOOH/${t}`)];
    const output: DecisionOutput = {
      question,
      chart: [],
      suggestion: aiAnswer,
      sources,
      raw: { model: deepseekConfig.model, usage: data.usage, toolResults, entities },
      routedAgents: ['deepseek', 'pdooh'],
      elapsedMs,
      model: deepseekConfig.model,
      tokens: totalTokens,
    };

    await persistDecision(userId, question, ['deepseek+pdooh'], output);
    logger.info({ model: deepseekConfig.model, tokens: totalTokens, elapsedMs, tools: Object.keys(toolResults).length }, '[DataDriven] done');
    return output;
  } catch (err: unknown) {
    clearTimeout(timeoutId);
    const errMsg = err instanceof Error ? err.message : String(err);
    if (err instanceof Error && err.name === 'AbortError') {
      logger.warn('[DataDriven] timeout 15s, using data + rules fallback');
    } else {
      logger.warn({ err: errMsg }, '[DataDriven] network error, using data + rules fallback');
    }
    return buildDataFallback(question, toolResults, toolErrors, entities);
  }
}

/**
 * 降级方案：用真实数据 + 模板拼接
 */
function buildDataFallback(
  question: string,
  toolResults: Record<string, unknown>,
  toolErrors: string[],
  entities: ReturnType<typeof extractEntities>,
): DecisionOutput {
  const lines: string[] = [];
  lines.push(`📍 城市：${entities.city}${entities.district ? ' · ' + entities.district : ''}`);
  if (entities.budget) lines.push(`💰 预算：${entities.budget}`);
  if (entities.brand) lines.push(`🏷 品牌：${entities.brand}`);
  lines.push('');

  // 基于真实数据生成模板回答
  const cityRes = toolResults.queryCityResources as { unit_door?: number; door_access?: number; smart_screen?: number; dao_gao?: number } | undefined;
  if (cityRes) {
    lines.push('📊 资源概览：');
    lines.push(`  单元门：${cityRes.unit_door ?? '-'} 个`);
    lines.push(`  门禁屏：${cityRes.door_access ?? '-'} 个`);
    lines.push(`  智能屏：${cityRes.smart_screen ?? '-'} 个`);
    lines.push(`  道  闸：${cityRes.dao_gao ?? '-'} 个`);
    lines.push('');
  }

  const roiRes = toolResults.calcRoi as { scenarios?: { neutral?: { roi: number } } } | undefined;
  if (roiRes?.scenarios?.neutral?.roi) {
    lines.push(`💹 ROI 中性场景：${roiRes.scenarios.neutral.roi}%`);
    lines.push('');
  }

  const audienceRes = toolResults.audienceInsight as { target_audience?: string; recommendation?: string } | undefined;
  if (audienceRes?.recommendation) {
    lines.push(`🎯 人群洞察：${audienceRes.recommendation}`);
    lines.push('');
  }

  if (toolErrors.length > 0) {
    lines.push(`⚠️ 部分工具调用失败：${toolErrors.join('; ')}`);
  }

  lines.push(`\n💡 如需更详细的投放方案，请补充品牌信息和具体预算。`);

  return {
    question,
    chart: [],
    suggestion: lines.join('\n'),
    sources: ['DataTemplate', ...Object.keys(toolResults).map((t) => `pDOOH/${t}`)],
    raw: { toolResults, entities, errors: toolErrors },
    routedAgents: ['pdooh'],
    elapsedMs: 0,
    model: 'data-template',
    tokens: 0,
  };
}

// ── DeepSeek AI 调用（兼容旧接口）─────────────────────────

/**
 * @deprecated 使用 dataDrivenAsk 替代，此函数保留用于快速纯文本对话
 */
export async function askDeepSeek(question: string, userId: number): Promise<DecisionOutput> {
  return dataDrivenAsk(question, userId);
}

// ── 对外入口 ──────────────────────────────────────────────

/**
 * 对外统一入口：数据驱动 DeepSeek 对话
 */
export async function ask(question: string, userId: number): Promise<DecisionOutput> {
  return dataDrivenAsk(question, userId);
}
