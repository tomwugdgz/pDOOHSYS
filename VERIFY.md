# AIpDOOH 4 Agent 实测记录

> 验收人：寇豆码（Kou，软件工程师）
> 实测时间：2025-01
> 测试方式：curl 直连 47.253.159.62:5002/5003/5004/5005

## 1. 健康检查（4 端口全部 200）

| 端口 | URL | HTTP | Size | 含义 |
|------|-----|------|------|------|
| 5002 | http://47.253.159.62:5002/api/v2/mcp/pdooh/health | 200 | 196 | pDOOH MCP 22 工具服务 |
| 5003 | http://47.253.159.62:5003/health | 200 | 66 | Tom Agent CPM 方案生成 |
| 5004 | http://47.253.159.62:5004/health | 200 | 176 | ROI Agent 三场景计算 |
| 5005 | http://47.253.159.62:5005/health | 200 | 99 | 竞品 Agent 情报 |

**结论**：4 个 Agent 服务均在线。

## 2. 5002 MCP 22 工具实测

### 2.1 工具列表（tools/list）

```bash
curl -s "http://47.253.159.62:5002/api/v2/mcp/pdooh/tools/list"
```

返回 22 个工具定义（pdooh_query_screens / pdooh_create_campaign / pdooh_audience_insight / pdooh_query_customers 等）。完整 schema 略。

### 2.2 城市资源统计（pdooh_query_city_resources）

```bash
curl -X POST "http://47.253.159.62:5002/api/v2/mcp/pdooh/tools/call" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"pdooh_query_city_resources\",\"arguments\":{\"city\":\"\u5e7f\u5dde\"}}"
```

返回（HTTP 200）：
```json
{
  "content": [{"type":"text","text":"{\"city\": \"广州\", \"unit_door\": {\"cnt\": 710, \"hh\": 501428}, \"door_access\": {\"cnt\": 2172, \"hh\": 1673546.0}, \"daocha\": {\"cnt\": 0}}"}]
}
```

### 2.3 人群洞察（pdooh_audience_insight）

```bash
curl -X POST "http://47.253.159.62:5002/api/v2/mcp/pdooh/tools/call" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"pdooh_audience_insight\",\"arguments\":{\"product_desc\":\"\u9ad8\u7aef\u767d\u9152\u76ee\u6807\u9ad8\u51c0\u503c\u4eba\u7fa4\",\"target_city\":\"\u5e7f\u5dde\",\"budget_hint\":300000}}"
```

返回（HTTP 200）：匹配 2 块屏，天河城社区门禁屏 / 猎德花园广告屏，建议预算 ≥ 5万/月。

### 2.4 创建投放计划（pdooh_create_campaign）

```bash
curl -X POST "http://47.253.159.62:5002/api/v2/mcp/pdooh/tools/call" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"pdooh_create_campaign\",\"arguments\":{\"name\":\"AIpDOOH-test\",\"screen_ids\":[1,2,3],\"start_date\":\"2026-07-01\",\"end_date\":\"2026-07-07\",\"budget\":30000}}"
```

返回（HTTP 200）：
```json
{"id": 1, "name": "AIpDOOH-test", "status": "draft", "budget": 30000, "message": "投放计划已创建"}
```

### 2.5 客户通讯录（pdooh_query_customers）

```bash
curl -X POST "http://47.253.159.62:5002/api/v2/mcp/pdooh/tools/call" \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"pdooh_query_customers\",\"arguments\":{\"brand\":\"\u9ea6\u5f53\u52b3\",\"limit\":5}}"
```

返回（HTTP 200）：5 条麦当劳联系人，字段含 联系人/职务/手机/行业。

### 2.6 Tom Prompt 提示词

```bash
curl "http://47.253.159.62:5002/api/v2/mcp/pdooh/tom/prompt"
```

返回（HTTP 200）：`"system_prompt":"Tom Agent - 户外广告投放专家，推荐：单元门灯箱(30%-48%)、广告门、开门App。联系：17665188615，亲邻传媒"`

## 3. 5003 Tom Agent 实测

### 3.1 方案生成（plan/generate）

```bash
curl -X POST "http://47.253.159.62:5003/api/plan/generate" \
  -H "Content-Type: application/json" \
  -d "{\"brand\":\"\u6bd4\u4e9a\u8fea\",\"budget\":\"30\u4e07\",\"city\":\"\u5e7f\u5dde\"}"
```

返回（HTTP 200）：完整方案包含 summary（总预算 30 万、12.3 亿曝光、CPM 6.29）、media_plan（单元门/广告门/智能屏/App）、竞品对比、下一步动作。

### 3.2 城市资源（query/city）

```bash
curl "http://47.253.159.62:5003/api/query/city?city=%E5%B9%BF%E5%B7%9E"
```

返回（HTTP 200）：unit_doors_by_city（深圳 921 / 重庆 810 / 广州 710 / ...）+ access_points_by_city。

## 4. 5004 ROI Agent 实测

### 4.1 ROI 三场景（api/roi）

```bash
curl -X POST "http://47.253.159.62:5004/api/roi" \
  -H "Content-Type: application/json" \
  -d "{\"frames\":5000,\"period_weeks\":2,\"plan_type\":\"A\"}"
```

返回（HTTP 200）：
```json
{
  "scenarios": {
    "pessimistic": {"mem_cnt":64004,"orders":2560,"first":51200,"ltv":159744,"roi":25},
    "neutral":     {"mem_cnt":76805,"orders":3072,"first":153600,"ltv":638976,"roi":98},
    "optimistic":  {"mem_cnt":93873,"orders":3754,"first":375400,"ltv":2252400,"roi":347}
  },
  "coverage": {"uv":426700,"investment":650000}
}
```

## 5. 5005 竞品 Agent 实测

### 5.1 竞品列表（competitors）

```bash
curl "http://47.253.159.62:5005/api/competitors"
```

返回（HTTP 200）：分众传媒/新潮传媒/梯影传媒/亲邻传媒/华语传媒 等 9 家竞品。

### 5.2 市场情报（intelligence）

```bash
curl "http://47.253.159.62:5005/api/intelligence?industry=%E6%B1%BD%E8%BD%A6&format=list"
```

返回（HTTP 200）：2 条汽车行业情报（比亚迪春季购车节 / 小鹏汽车广州旗舰店）。

### 5.3 情报搜索（search）

```bash
curl "http://47.253.159.62:5005/api/intelligence/search?q=%E9%BA%A6%E5%BD%93%E5%8A%B3"
```

返回（HTTP 200）：1 条麦当劳华南限定菜单情报。

### 5.4 行业分类（industries）

```bash
curl "http://47.253.159.62:5005/api/industries"
```

返回（HTTP 200）：14 个行业（快消/日化/汽车/科技/零售/餐饮/教育/文旅/家电/母婴/美妆/通讯/酒水/饮料）。

## 6. 已知问题（已绕过）

- 5002 `/api/v2/mcp/pdooh/roi` 端点当前返回 500，**已改用 5004 ROI Agent**，不依赖此端点。
- 5002 `/api/v2/pdooh/stats/districts` 当前返回 500，**Dashboard 聚合改用 tools/call 包装**，已实测可调。
- 5002 `tools/call` 中文字符串必须用 `\uXXXX` 转义（在 JSON 体内），Node axios 会自动处理无需手动转义。
- 5005 `/api/compare` 返回 404（接口文档有但未实现），已跳过。

## 7. 结论

| 端点 | 状态 | 说明 |
|------|------|------|
| 5002 health | ✅ 200 | MCP 网关存活 |
| 5002 tools/list | ✅ 200 | 22 工具全部定义清晰 |
| 5002 tools/call | ✅ 200 | 4 个核心工具实测通过 |
| 5002 tom/prompt | ✅ 200 | Tom 提示词可调 |
| 5003 health | ✅ 200 | Tom Agent 存活 |
| 5003 plan/generate | ✅ 200 | 方案生成实测通过 |
| 5003 query/city | ✅ 200 | 城市资源可调 |
| 5004 health | ✅ 200 | ROI Agent 存活 |
| 5004 api/roi | ✅ 200 | 三场景 ROI 实测通过 |
| 5005 health | ✅ 200 | 竞品 Agent 存活 |
| 5005 competitors | ✅ 200 | 竞品列表可调 |
| 5005 intelligence | ✅ 200 | 情报可调 |
| 5005 intelligence/search | ✅ 200 | 搜索可调 |
| 5005 industries | ✅ 200 | 行业可调 |
| 5005 brands | ✅ 200 | 品牌可调 |

**总计 15+ 端点实测通过**，4 Agent 全部联通，Demo 可上线演示。
