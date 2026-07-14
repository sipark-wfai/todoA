// 클라이언트 API 헬퍼 (B4) — fetch 래퍼
import type { Project, Tag, Todo } from "$lib/types";

async function req<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "content-type": "application/json" },
    ...init,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new Error(body?.error?.message ?? `요청 실패 (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export interface NewTodoPayload {
  title: string;
  notes?: string | null;
  dueDate?: string | null;
  priority?: number;
  projectId?: number | null;
  tagIds?: number[];
  sortOrder?: number;
}

export const api = {
  createTodo: (p: NewTodoPayload) =>
    req<Todo>("/api/todos", { method: "POST", body: JSON.stringify(p) }),
  patchTodo: (id: number, patch: Partial<NewTodoPayload> & { completed?: boolean }) =>
    req<Todo>(`/api/todos/${id}`, { method: "PATCH", body: JSON.stringify(patch) }),
  deleteTodo: (id: number) => req<{ ok: true }>(`/api/todos/${id}`, { method: "DELETE" }),
  createProject: (p: { name: string; color?: string }) =>
    req<Project>("/api/projects", { method: "POST", body: JSON.stringify(p) }),
  createTag: (p: { name: string; color?: string }) =>
    req<Tag>("/api/tags", { method: "POST", body: JSON.stringify(p) }),
};
