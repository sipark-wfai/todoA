// SQLite 연결 (B3 §2) — 서버 전용
// Vite dev/HMR에서 모듈이 여러 번 평가되어도 연결·마이그레이션은 1회만 수행되도록
// globalThis에 싱글턴으로 캐시한다.
import Database from "better-sqlite3";
import { drizzle, type BetterSQLite3Database } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import { existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import * as schema from "./schema";
import { seedIfEmpty } from "./bootstrap";

type Db = BetterSQLite3Database<typeof schema>;
const globalForDb = globalThis as unknown as { __todoa?: Db };

function create(): Db {
  const DB_PATH = process.env.DATABASE_PATH ?? "data/todoA.db";
  const dir = dirname(DB_PATH);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

  const sqlite = new Database(DB_PATH);
  sqlite.pragma("journal_mode = WAL"); // 동시 읽기 성능
  sqlite.pragma("foreign_keys = ON"); // FK 제약 활성화

  const database = drizzle(sqlite, { schema });

  // 마이그레이션 적용 (B3 §4) → 최초 시드. 경로는 프로젝트 루트 기준.
  const migrationsFolder =
    process.env.MIGRATIONS_DIR ?? join(process.cwd(), "src/lib/server/db/migrations");
  migrate(database, { migrationsFolder });
  seedIfEmpty(sqlite);

  return database;
}

export const db: Db = globalForDb.__todoa ?? (globalForDb.__todoa = create());
