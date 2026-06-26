import fs from 'fs';
import path from 'path';
import { getDb } from './sqlite';
import { logger } from '../utils/logger';

export async function runMigrate(): Promise<void> {
  const db = getDb();
  const schemaPath = path.resolve(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf-8');
  db.exec(sql);
  logger.info('db.migrate.executed');
}

if (require.main === module) {
  void runMigrate().then(() => process.exit(0));
}
