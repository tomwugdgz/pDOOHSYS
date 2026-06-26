import { BaseAgent } from './BaseAgent';
import { env } from '../config/env';

/**
 * 5004 ROI Agent — 三场景计算
 */
export class RoiAgent extends BaseAgent {
  readonly id = 'RoiAgent';
  readonly displayName = 'ROI 三场景';

  constructor() {
    super(env.ROI_BASE_URL, 'RoiAgent');
  }

  protected healthEndpoint(): string { return '/health'; }
  protected healthMethod(): 'GET' | 'POST' { return 'GET'; }

  async calcRoi(input: { frames: number; period_weeks: number; plan_type?: string; category?: string }) {
    return this.post('/api/roi', input);
  }

  async getFormula() {
    return this.get('/api/formula');
  }
}
