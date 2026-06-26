import { BaseAgent } from './BaseAgent';
import { env } from '../config/env';

/**
 * 5002 pDOOH MCP — 22 个工具
 * 调用方式：POST /api/v2/mcp/pdooh/tools/call  body={name, arguments}
 * 响应格式：{content:[{type:'text', text:'<JSON string>'}]}
 */
export class PdoohAgent extends BaseAgent {
  readonly id = 'PdoohAgent';
  readonly displayName = 'pDOOH MCP';

  constructor() {
    super(env.PDOOH_BASE_URL, 'PdoohAgent');
  }

  protected healthEndpoint(): string { return '/api/v2/mcp/pdooh/health'; }
  protected healthMethod(): 'GET' | 'POST' { return 'GET'; }

  /**
   * 通用工具调用（22 工具全部走这里）
   */
  async callTool<T = unknown>(name: string, args: Record<string, unknown> = {}): Promise<T> {
    const raw = await this.post<{ content?: Array<{ type: string; text: string }> }>(
      '/api/v2/mcp/pdooh/tools/call',
      { name, arguments: args },
    );
    // 解开 content[0].text
    const text = raw?.content?.[0]?.text;
    if (!text) return raw as T;
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  // ---- 22 工具的语义化封装 ----

  async queryScreens(city: string, district?: string, limit = 10) {
    return this.callTool('pdooh_query_screens', { city, district, limit });
  }
  async getScreenAudience(screenId: string | number) {
    return this.callTool('pdooh_get_screen_audience', { screen_id: Number(screenId) });
  }
  async createCampaign(input: { name: string; screen_ids: number[]; start_date: string; end_date: string; budget: number; creative_text?: string }) {
    return this.callTool('pdooh_create_campaign', input);
  }
  async queryCampaigns(status?: string, limit = 20) {
    return this.callTool('pdooh_query_campaigns', { status, limit });
  }
  async submitCreative(campaignId: string | number, content: string) {
    return this.callTool('pdooh_submit_creative', { campaign_id: Number(campaignId), content });
  }
  async queryReport(campaignId?: string | number) {
    return this.callTool('pdooh_query_report', campaignId ? { campaign_id: Number(campaignId) } : {});
  }
  async complianceCheck(content: string, industry?: string) {
    return this.callTool('pdooh_compliance_check', { content, industry });
  }
  async queryLocalScreens(city: string, district?: string) {
    return this.callTool('pdooh_query_local_screens', { city, district });
  }
  async queryLocalStats(city: string) {
    return this.callTool('pdooh_query_local_stats', { city });
  }
  async searchLocalCommunity(keyword: string, city?: string) {
    return this.callTool('pdooh_search_local_community', { keyword, city });
  }
  async audienceInsight(productDesc: string, targetCity?: string, budgetHint?: number) {
    return this.callTool('pdooh_audience_insight', {
      product_desc: productDesc,
      target_city: targetCity,
      budget_hint: budgetHint,
    });
  }
  async queryAccessPoints(city: string, district?: string, limit = 100) {
    return this.callTool('pdooh_query_access_points', { city, district, limit });
  }
  async querySmartFrames(city: string, district?: string, limit = 100) {
    return this.callTool('pdooh_query_smart_frames', { city, district, limit });
  }
  async queryDaochaPoints(city: string, limit = 100) {
    return this.callTool('pdooh_query_daocha_points', { city, limit });
  }
  async queryLedPoints(city: string, limit = 100) {
    return this.callTool('pdooh_query_led_points', { city, limit });
  }
  async queryElevatorFrames(city: string, limit = 100) {
    return this.callTool('pdooh_query_elevator_frames', { city, limit });
  }
  async querySmartScreen(city: string, district?: string, limit = 100) {
    return this.callTool('pdooh_query_smart_screen', { city, district, limit });
  }
  async queryShadowPoints(city: string, limit = 100) {
    return this.callTool('pdooh_query_shadow_points', { city, limit });
  }
  async queryCityResources(city: string) {
    return this.callTool('pdooh_query_city_resources', { city });
  }
  async queryCitySummary(limit = 20) {
    return this.callTool('pdooh_query_city_summary', { limit });
  }
  async queryCustomers(brand?: string, industry?: string, limit = 20) {
    return this.callTool('pdooh_query_customers', { brand, industry, limit });
  }
  async calcRoi(input: { category?: string; frames: number; period_weeks: number; media_type?: string; price_type?: string }) {
    return this.callTool('pdooh_calc_roi', {
      category: input.category ?? '通用',
      frames: input.frames,
      period_weeks: input.period_weeks,
      media_type: input.media_type ?? 'unit_door',
      price_type: input.price_type ?? 'exchange',
    });
  }

  /** Tom 提示词 */
  async tomPrompt() {
    const raw = await this.get<{ system_prompt: string }>('/api/v2/mcp/pdooh/tom/prompt');
    return raw.system_prompt ?? '';
  }
}
