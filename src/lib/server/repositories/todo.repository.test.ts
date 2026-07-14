import { describe, it, expect, beforeAll } from "vitest";

// 격리된 in-memory DB 사용 (import 전에 env 설정 필요 → 동적 import)
let repo: typeof import("./todo.repository");
let projectRepo: typeof import("./project.repository");

beforeAll(async () => {
  process.env.DATABASE_PATH = ":memory:";
  projectRepo = await import("./project.repository");
  repo = await import("./todo.repository");
});

describe("todo.repository (in-memory)", () => {
  it("createTodo → getTodo 왕복", () => {
    const created = repo.createTodo({ title: "테스트 할 일", priority: 2 });
    expect(created.id).toBeGreaterThan(0);
    expect(created.title).toBe("테스트 할 일");
    expect(created.priority).toBe(2);
    expect(created.completed).toBe(false);

    const fetched = repo.getTodo(created.id);
    expect(fetched?.title).toBe("테스트 할 일");
  });

  it("completed 토글 시 completedAt이 세팅/해제된다", () => {
    const t = repo.createTodo({ title: "완료 테스트" });
    const done = repo.updateTodo(t.id, { completed: true });
    expect(done?.completed).toBe(true);
    expect(done?.completedAt).not.toBeNull();

    const undone = repo.updateTodo(t.id, { completed: false });
    expect(undone?.completed).toBe(false);
    expect(undone?.completedAt).toBeNull();
  });

  it("태그 재동기화 — tagIds 교체", () => {
    const p = projectRepo.listProjects();
    expect(p.length).toBeGreaterThan(0); // 시드 프로젝트 존재
    const t = repo.createTodo({ title: "태그 테스트", tagIds: [1] });
    expect(t.tagIds).toEqual([1]);
    const updated = repo.updateTodo(t.id, { tagIds: [2, 3] });
    expect(updated?.tagIds.sort()).toEqual([2, 3]);
    const cleared = repo.updateTodo(t.id, { tagIds: [] });
    expect(cleared?.tagIds).toEqual([]);
  });

  it("deleteTodo 후 getTodo는 null", () => {
    const t = repo.createTodo({ title: "삭제 대상" });
    expect(repo.deleteTodo(t.id)).toBe(true);
    expect(repo.getTodo(t.id)).toBeNull();
    expect(repo.deleteTodo(t.id)).toBe(false); // 이미 없음
  });

  it("존재하지 않는 항목 업데이트는 null", () => {
    expect(repo.updateTodo(999999, { title: "x" })).toBeNull();
  });
});
