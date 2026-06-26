import { Pdooh } from '../agents';
import { logger } from '../utils/logger';

export interface GanttItem {
  id: string;
  name: string;
  start: string;
  end: string;
  status: 'running' | 'planned' | 'finished' | 'paused';
  budget: number;
  mediaType: string;
}

export async function getGantt(range: string = '30d'): Promise<GanttItem[]> {
  try {
    const raw = (await Pdooh.queryCampaigns(undefined, 50)) as unknown;
    if (!Array.isArray(raw)) return [];
    // 远端数据字段名不一定统一，做轻量归一化
    return (raw as Array<Record<string, unknown>>).slice(0, 30).map((c, i) => {
      const id = String(c['id'] ?? c['campaign_id'] ?? `CMP-${i}`);
      const name = String(c['name'] ?? c['campaign_name'] ?? `计划 ${id}`);
      const start = String(c['start_date'] ?? c['startDate'] ?? new Date().toISOString().slice(0, 10));
      const end = String(c['end_date'] ?? c['endDate'] ?? new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
      const status = (c['status'] ?? 'running') as GanttItem['status'];
      const budget = Number(c['budget'] ?? 0);
      const mediaType = String(c['media_type'] ?? 'unit_door');
      return { id, name, start, end, status, budget, mediaType };
    });
  } catch (e) {
    logger.warn({ err: e }, 'progress.gantt.fail');
    return [];
  }
}
