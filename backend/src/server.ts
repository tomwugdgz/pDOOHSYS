import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { app } from './app';
import { env } from './config/env';
import { logger } from './utils/logger';
import { runMigrate } from './db/migrate';
import { runSeed } from './db/seed';
import { startAgentHealthCron } from './jobs/agentHealth.cron';

async function bootstrap(): Promise<void> {
  try {
    logger.info({ port: env.PORT, env: env.NODE_ENV }, 'server.bootstrap.start');

    // 1. 数据库迁移
    await runMigrate();
    logger.info('db.migrate.done');

    // 2. 种子数据（仅当表为空时）
    await runSeed();
    logger.info('db.seed.done');

    // 3. 启动 Agent 健康检查
    startAgentHealthCron();
    logger.info({ cron: env.AGENT_HEALTH_CRON }, 'cron.agentHealth.started');

    // 4. 启动 HTTP
    const server = app.listen(env.PORT, () => {
      logger.info({ port: env.PORT }, 'server.listening');
      logger.info(`Demo accounts: admin/123456  boss/123456  sales01/123456  cs01/123456  ops01/123456  rd01/123456`);
    });

    // 优雅关闭
    const shutdown = (signal: string) => {
      logger.info({ signal }, 'server.shutdown');
      server.close(() => process.exit(0));
      setTimeout(() => process.exit(1), 5000);
    };
    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('unhandledRejection', (err) => logger.error({ err }, 'unhandledRejection'));
    process.on('uncaughtException', (err) => logger.error({ err }, 'uncaughtException'));
  } catch (err) {
    logger.error({ err }, 'server.bootstrap.fail');
    process.exit(1);
  }
}

void bootstrap();
