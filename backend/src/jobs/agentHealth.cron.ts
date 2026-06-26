import cron from 'node-cron';
import { env } from '../config/env';
import { checkAll } from '../services/agent.service';
import { logger } from '../utils/logger';

let task: cron.ScheduledTask | null = null;
let consecutiveDown: Record<string, number> = {};

export function startAgentHealthCron(): void {
  if (task) return;
  task = cron.schedule(env.AGENT_HEALTH_CRON, async () => {
    try {
      const results = await checkAll();
      // 累计 down 次数，连续 ≥3 触发告警
      for (const r of results) {
        if (r.status === 'down') {
          consecutiveDown[r.id] = (consecutiveDown[r.id] ?? 0) + 1;
          if (consecutiveDown[r.id] >= 3) {
            logger.warn({ agent: r.id, count: consecutiveDown[r.id] }, 'agent.down.alert');
            // 实际项目可在此接入邮件/钉钉告警
          }
        } else {
          consecutiveDown[r.id] = 0;
        }
      }
    } catch (err) {
      logger.error({ err }, 'cron.checkAll.fail');
    }
  });
  logger.info({ cron: env.AGENT_HEALTH_CRON }, 'cron.agentHealth.scheduled');
}

export function stopAgentHealthCron(): void {
  if (task) {
    task.stop();
    task = null;
    logger.info('cron.agentHealth.stopped');
  }
}
