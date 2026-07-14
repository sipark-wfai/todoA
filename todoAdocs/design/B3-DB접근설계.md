# B3. DB 접근 & 마이그레이션 설계

> [B1 아키텍처](B1-아키텍처.md) · [B2 데이터모델](B2-데이터모델.md) 기반

## 1. 기술 선택
| 항목 | 선택 | 근거 |
|------|------|------|
| 드라이버 | **better-sqlite3** | 동기 API, 고성능, 서버 단일 프로세스에 최적 |
| ORM | **Drizzle ORM** | 타입 안전, SQL에 가까움, 마이그레이션(`drizzle-kit`) 내장 |
| 검증 | Zod 또는 Valibot | 서버 입력 스키마 검증 (경량이면 Valibot) |

> 대안: 순수 `better-sqlite3` + 직접 SQL(초경량) / Prisma(무거움, SQLite 동기성 약함). MVP엔 Drizzle이 균형점.

## 2. 연결 관리 (싱글턴)
```ts
// src/lib/server/db/index.ts
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';

const sqlite = new Database('data/todoA.db');
sqlite.pragma('journal_mode = WAL');   // 동시 읽기 성능
sqlite.pragma('foreign_keys = ON');    // FK 제약 활성화

export const db = drizzle(sqlite, { schema });
```
- 프로세스 당 단일 커넥션 재사용(better-sqlite3는 동기·단일 연결로 충분).
- `WAL` 모드로 읽기 성능 향상.
- **서버 전용**(`$lib/server`) — 클라이언트 번들 유입 차단.

## 3. 스키마 정의 (Drizzle 예시)
```ts
// src/lib/server/db/schema.ts
import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';

export const projects = sqliteTable('projects', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  color: text('color').notNull().default('#888888'),
  sortOrder: real('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
});

export const todos = sqliteTable('todos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  notes: text('notes'),
  completed: integer('completed', { mode: 'boolean' }).notNull().default(false),
  dueDate: text('due_date'),
  priority: integer('priority').notNull().default(0),
  projectId: integer('project_id').references(() => projects.id, { onDelete: 'set null' }),
  sortOrder: real('sort_order').notNull().default(0),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  completedAt: text('completed_at'),
});
// tags, todoTags 동일 패턴 (todoTags는 복합 PK)
```

## 4. 마이그레이션 전략
- `drizzle-kit generate` → SQL 마이그레이션 파일 생성(`src/lib/server/db/migrations/`).
- 앱 부팅 시 또는 별도 스크립트로 `migrate()` 실행.
```ts
// scripts/migrate.ts
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { db } from '../src/lib/server/db';
migrate(db, { migrationsFolder: 'src/lib/server/db/migrations' });
```
- **버전 관리**: 마이그레이션 파일을 커밋. 스키마 변경은 항상 새 마이그레이션으로.
- **시드 데이터**: 최초 실행 시 기본 프로젝트/샘플 태스크(옵션) 삽입 스크립트.

## 5. 리포지토리 계층
DB 쿼리는 리포지토리에 캡슐화하여 서비스·라우트에서 재사용.
```ts
// src/lib/server/repositories/todo.repository.ts (시그니처)
listTodos(filter: TodoFilter): Todo[]
getTodo(id: number): Todo | null
createTodo(input: NewTodo): Todo
updateTodo(id: number, patch: Partial<Todo>): Todo
deleteTodo(id: number): void
setTags(todoId: number, tagIds: number[]): void
reorder(id: number, newSortOrder: number): void
```
- 뷰/필터/정렬/검색 조합은 서비스에서 `TodoFilter`로 구성 → 리포지토리가 쿼리 빌드.
- 태그 동기화·재정렬 등 다중 쓰기는 **트랜잭션**으로 묶음.

## 6. 데이터 정합성
- 모든 쓰기는 파라미터 바인딩(인젝션 방지, SEC-2).
- `created_at/updated_at`은 서버에서 ISO8601(UTC)로 세팅.
- 다중 문 연산(예: 태그 재설정 = 삭제+삽입)은 `db.transaction()`.

## 7. 운영 고려
- DB 파일 경로 환경변수화(`DATABASE_PATH`, 기본 `data/todoA.db`).
- `data/`는 `.gitignore`. 백업은 파일 복사(WAL 체크포인트 후).
- 배포 어댑터에서 파일 영속 볼륨 필요(서버리스는 부적합 → node 어댑터 권장). → 확장 [C4].
