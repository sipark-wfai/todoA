// Todo 리포지토리 (B3 §5) — 쿼리 캡슐화
import { eq, inArray } from "drizzle-orm";
import { db } from "../db";
import { todos, todoTags } from "../db/schema";
import type { Priority, Todo } from "$lib/types";
import type { NewTodoInput, PatchTodoInput } from "../validation";

function nowIso(): string {
  return new Date().toISOString();
}

type TodoRow = typeof todos.$inferSelect;

function toDto(row: TodoRow, tagIds: number[]): Todo {
  return {
    id: row.id,
    title: row.title,
    notes: row.notes,
    completed: row.completed,
    dueDate: row.dueDate,
    priority: row.priority as Priority,
    projectId: row.projectId,
    tagIds,
    sortOrder: row.sortOrder,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    completedAt: row.completedAt,
  };
}

/** 여러 todo에 대한 tagId 매핑을 한 번에 조회 */
function tagMapFor(todoIds: number[]): Map<number, number[]> {
  const map = new Map<number, number[]>();
  if (todoIds.length === 0) return map;
  const rows = db.select().from(todoTags).where(inArray(todoTags.todoId, todoIds)).all();
  for (const r of rows) {
    const arr = map.get(r.todoId) ?? [];
    arr.push(r.tagId);
    map.set(r.todoId, arr);
  }
  return map;
}

export function listTodos(): Todo[] {
  const rows = db.select().from(todos).all();
  const map = tagMapFor(rows.map((r) => r.id));
  return rows.map((r) => toDto(r, map.get(r.id) ?? []));
}

export function getTodo(id: number): Todo | null {
  const row = db.select().from(todos).where(eq(todos.id, id)).get();
  if (!row) return null;
  return toDto(row, tagMapFor([id]).get(id) ?? []);
}

export function createTodo(input: NewTodoInput): Todo {
  const ts = nowIso();
  return db.transaction((tx) => {
    const inserted = tx
      .insert(todos)
      .values({
        title: input.title,
        notes: input.notes ?? null,
        completed: false,
        dueDate: input.dueDate ?? null,
        priority: input.priority ?? 0,
        projectId: input.projectId ?? null,
        sortOrder: input.sortOrder ?? Date.now(),
        createdAt: ts,
        updatedAt: ts,
        completedAt: null,
      })
      .returning()
      .get();

    const tagIds = input.tagIds ?? [];
    if (tagIds.length > 0) {
      tx.insert(todoTags)
        .values(tagIds.map((tagId) => ({ todoId: inserted.id, tagId })))
        .run();
    }
    return toDto(inserted, tagIds);
  });
}

export function updateTodo(id: number, patch: PatchTodoInput): Todo | null {
  const ts = nowIso();
  return db.transaction((tx) => {
    const existing = tx.select().from(todos).where(eq(todos.id, id)).get();
    if (!existing) return null;

    const values: Partial<TodoRow> = { updatedAt: ts };
    if (patch.title !== undefined) values.title = patch.title;
    if (patch.notes !== undefined) values.notes = patch.notes;
    if (patch.dueDate !== undefined) values.dueDate = patch.dueDate;
    if (patch.priority !== undefined) values.priority = patch.priority;
    if (patch.projectId !== undefined) values.projectId = patch.projectId;
    if (patch.sortOrder !== undefined) values.sortOrder = patch.sortOrder;
    if (patch.completed !== undefined) {
      values.completed = patch.completed;
      values.completedAt = patch.completed ? ts : null;
    }

    const updated = tx.update(todos).set(values).where(eq(todos.id, id)).returning().get();

    let tagIds: number[];
    if (patch.tagIds !== undefined) {
      tx.delete(todoTags).where(eq(todoTags.todoId, id)).run();
      if (patch.tagIds.length > 0) {
        tx.insert(todoTags)
          .values(patch.tagIds.map((tagId) => ({ todoId: id, tagId })))
          .run();
      }
      tagIds = patch.tagIds;
    } else {
      tagIds = tx
        .select()
        .from(todoTags)
        .where(eq(todoTags.todoId, id))
        .all()
        .map((r) => r.tagId);
    }
    return toDto(updated, tagIds);
  });
}

export function deleteTodo(id: number): boolean {
  const res = db.delete(todos).where(eq(todos.id, id)).run();
  return res.changes > 0;
}
