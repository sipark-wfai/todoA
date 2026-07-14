import { describe, it, expect } from "vitest";
import { newTodoSchema, patchTodoSchema, newProjectSchema } from "./validation";

describe("newTodoSchema", () => {
  it("유효한 최소 입력 통과", () => {
    const r = newTodoSchema.safeParse({ title: "할 일" });
    expect(r.success).toBe(true);
  });
  it("빈 제목 거부", () => {
    expect(newTodoSchema.safeParse({ title: "" }).success).toBe(false);
    expect(newTodoSchema.safeParse({ title: "   " }).success).toBe(false);
  });
  it("우선순위 범위 검증 (0~3)", () => {
    expect(newTodoSchema.safeParse({ title: "x", priority: 3 }).success).toBe(true);
    expect(newTodoSchema.safeParse({ title: "x", priority: 4 }).success).toBe(false);
    expect(newTodoSchema.safeParse({ title: "x", priority: -1 }).success).toBe(false);
  });
  it("잘못된 날짜 거부", () => {
    expect(newTodoSchema.safeParse({ title: "x", dueDate: "not-a-date" }).success).toBe(false);
    expect(newTodoSchema.safeParse({ title: "x", dueDate: "2026-07-14T00:00:00Z" }).success).toBe(true);
  });
  it("dueDate null 허용", () => {
    expect(newTodoSchema.safeParse({ title: "x", dueDate: null }).success).toBe(true);
  });
});

describe("patchTodoSchema", () => {
  it("부분 업데이트 — completed만", () => {
    const r = patchTodoSchema.safeParse({ completed: true });
    expect(r.success).toBe(true);
  });
  it("tagIds 배열 검증", () => {
    expect(patchTodoSchema.safeParse({ tagIds: [1, 2, 3] }).success).toBe(true);
    expect(patchTodoSchema.safeParse({ tagIds: [0] }).success).toBe(false);
  });
});

describe("newProjectSchema", () => {
  it("색상 hex 형식 검증", () => {
    expect(newProjectSchema.safeParse({ name: "업무", color: "#3b82f6" }).success).toBe(true);
    expect(newProjectSchema.safeParse({ name: "업무", color: "blue" }).success).toBe(false);
  });
});
