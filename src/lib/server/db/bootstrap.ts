// 초기 시드 (B2). 마이그레이션으로 스키마가 준비된 뒤, DB가 비어있으면 실행.
import type BetterSqlite3 from "better-sqlite3";

function dayIso(offset: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offset);
  return d.toISOString();
}

export function seedIfEmpty(sqlite: BetterSqlite3.Database) {
  const count = sqlite.prepare("SELECT COUNT(*) AS c FROM projects").get() as { c: number };
  if (count.c > 0) return;

  const now = new Date().toISOString();
  const insProject = sqlite.prepare(
    "INSERT INTO projects (name, color, sort_order, created_at) VALUES (?, ?, ?, ?)",
  );
  const insTag = sqlite.prepare("INSERT INTO tags (name, color, created_at) VALUES (?, ?, ?)");
  const insTodo = sqlite.prepare(
    `INSERT INTO todos (title, notes, completed, due_date, priority, project_id, sort_order, created_at, updated_at, completed_at)
     VALUES (@title, @notes, @completed, @dueDate, @priority, @projectId, @sortOrder, @createdAt, @updatedAt, @completedAt)`,
  );
  const insTodoTag = sqlite.prepare("INSERT INTO todo_tags (todo_id, tag_id) VALUES (?, ?)");

  const seed = sqlite.transaction(() => {
    const work = insProject.run("업무", "#3b82f6", 1, now).lastInsertRowid as number;
    const personal = insProject.run("개인", "#22c55e", 2, now).lastInsertRowid as number;
    const study = insProject.run("학습", "#a855f7", 3, now).lastInsertRowid as number;

    const urgent = insTag.run("긴급", "#ef4444", now).lastInsertRowid as number;
    const meeting = insTag.run("회의", "#f59e0b", now).lastInsertRowid as number;
    const idea = insTag.run("아이디어", "#06b6d4", now).lastInsertRowid as number;

    const rows = [
      { title: "보고서 초안 작성", notes: "3분기 실적 요약 포함", completed: 0, dueDate: dayIso(0), priority: 3, projectId: work, sortOrder: 1000, tags: [urgent] },
      { title: "팀 회의 준비", notes: null, completed: 0, dueDate: dayIso(1), priority: 2, projectId: work, sortOrder: 2000, tags: [meeting] },
      { title: "이메일 회신", notes: null, completed: 1, dueDate: dayIso(-1), priority: 1, projectId: work, sortOrder: 3000, tags: [] },
      { title: "장보기 — 우유, 계란", notes: "집 앞 마트", completed: 0, dueDate: dayIso(0), priority: 0, projectId: personal, sortOrder: 4000, tags: [] },
      { title: "SvelteKit 튜토리얼 4장", notes: "runes 파트", completed: 0, dueDate: dayIso(3), priority: 2, projectId: study, sortOrder: 5000, tags: [idea] },
      { title: "운동 30분", notes: null, completed: 0, dueDate: null, priority: 0, projectId: personal, sortOrder: 6000, tags: [] },
    ];

    for (const r of rows) {
      const id = insTodo.run({
        title: r.title, notes: r.notes, completed: r.completed, dueDate: r.dueDate,
        priority: r.priority, projectId: r.projectId, sortOrder: r.sortOrder,
        createdAt: now, updatedAt: now, completedAt: r.completed ? now : null,
      }).lastInsertRowid as number;
      for (const tagId of r.tags) insTodoTag.run(id, tagId);
    }
  });
  seed();
}
