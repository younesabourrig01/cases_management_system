import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { initSchemaSql } from './schema';

let dbInstance: Database.Database | null = null;

export interface DatabaseOptions {
  dbPath?: string;
}

/**
 * Initializes and returns the better-sqlite3 database instance.
 * Automatically runs table migrations and enables WAL mode.
 */
export const getLocalDb = (options?: DatabaseOptions): Database.Database => {
  if (dbInstance) {
    return dbInstance;
  }

  // Default path in api directory or specified path
  const defaultPath = path.resolve(process.cwd(), 'local_cases.sqlite');
  const resolvedPath = options?.dbPath || process.env.DB_PATH || defaultPath;

  const dbDir = path.dirname(resolvedPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  dbInstance = new Database(resolvedPath);

  // High performance & integrity pragmas
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');

  // Execute initial schema
  dbInstance.exec(initSchemaSql);

  // Migrate existing databases to include quantity column on cases
  const caseColumns = dbInstance.prepare('PRAGMA table_info(cases)').all() as { name: string }[];
  if (!caseColumns.some((col) => col.name === 'quantity')) {
    dbInstance.exec('ALTER TABLE cases ADD COLUMN quantity INTEGER NOT NULL DEFAULT 0');
  }

  console.log(`[SQLite] Local database connected at: ${resolvedPath}`);
  return dbInstance;
};

export const closeLocalDb = (): void => {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    console.log('[SQLite] Local database closed.');
  }
};
