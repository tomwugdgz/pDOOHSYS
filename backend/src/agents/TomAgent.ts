import { BaseAgent } from './BaseAgent';
import { env } from '../config/env';

/**
 * 5003 Tom Agent — CPM 计算 + 方案生成
 */
export class TomAgent extends BaseAgent {
  readonly id = 'TomAgent';
  readonly displayName = 'Tom 方案/CPM';

  constructor() {
    super(env.TOM_BASE_URL, 'TomAgent');
  }

  protected healthEndpoint(): string { return '/health'; }
  protected healthMethod(): 'GET' | 'POST' { return 'GET'; }

  async generatePlan(input: { brand: string; budget: string; city?: string; industry?: string }) {
    return this.post('/api/plan/generate', input);
  }

  async cpmTrack(input: { city: string; media_type: string; weeks: number; limit?: number }) {
    return this.post('/api/cpm/track', input);
  }

  async cpmCompare(input: { unit_qty: number; access_qty: number; weeks: number }) {
    return this.post('/api/cpm/compare', input);
  }

  async queryPoints(criteria: Record<string, unknown>) {
    return this.post('/api/query/points', criteria);
  }

  async queryCity(city: string) {
    return this.get('/api/query/city', { city });
  }

  async getPrompt() {
    return this.get('/api/prompt');
  }
}
