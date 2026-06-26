import { BaseAgent } from './BaseAgent';
import { env } from '../config/env';

/**
 * 5005 竞品 Agent — 竞品监控 + 市场情报
 */
export class CompeteAgent extends BaseAgent {
  readonly id = 'CompeteAgent';
  readonly displayName = '竞品监控';

  constructor() {
    super(env.COMPETE_BASE_URL, 'CompeteAgent');
  }

  protected healthEndpoint(): string { return '/health'; }
  protected healthMethod(): 'GET' | 'POST' { return 'GET'; }

  async listCompetitors() {
    return this.get('/api/competitors');
  }
  async pricing() {
    return this.get('/api/pricing');
  }
  async intelligence(industry?: string, brand?: string, format?: 'json' | 'list') {
    return this.get('/api/intelligence', { industry, brand, format });
  }
  async intelligenceStats() {
    return this.get('/api/intelligence/stats');
  }
  async intelligenceSearch(q: string) {
    return this.get('/api/intelligence/search', { q });
  }
  async industries() {
    const r = await this.get<{ industries: string[] }>('/api/industries');
    return r.industries ?? [];
  }
  async brands() {
    const r = await this.get<{ brands: string[] }>('/api/brands');
    return r.brands ?? [];
  }
}
