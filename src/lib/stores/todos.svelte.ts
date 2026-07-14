// 클라이언트 상태 (B8 상태관리) — Svelte 5 runes + API 연동(낙관적 업데이트)
import type { Priority, Project, SortKey, Tag, Todo, ViewId } from "$lib/types";
import { isOverdue, isToday } from "$lib/date";
import { api, type NewTodoPayload } from "$lib/api";

interface Filter {
  view: ViewId;
  projectId: number | null;
  tagId: number | null;
  query: string;
  sort: SortKey;
  dir: "asc" | "desc";
}

class TodoStore {
  todos = $state<Todo[]>([]);
  projects = $state<Project[]>([]);
  tags = $state<Tag[]>([]);

  selectedId = $state<number | null>(null);
  error = $state<string | null>(null);
  hydrated = $state(false);

  filter = $state<Filter>({
    view: "all",
    projectId: null,
    tagId: null,
    query: "",
    sort: "manual",
    dir: "asc",
  });

  /** SSR load 결과 주입 (한 번) */
  setInitial(todos: Todo[], projects: Project[], tags: Tag[]) {
    if (this.hydrated) return;
    this.todos = todos;
    this.projects = projects;
    this.tags = tags;
    this.hydrated = true;
  }

  selected = $derived(this.todos.find((t) => t.id === this.selectedId) ?? null);

  counts = $derived({
    all: this.todos.filter((t) => !t.completed).length,
    today: this.todos.filter((t) => !t.completed && (isToday(t.dueDate) || isOverdue(t.dueDate, t.completed))).length,
    upcoming: this.todos.filter((t) => !t.completed && t.dueDate && !isToday(t.dueDate) && !isOverdue(t.dueDate, t.completed)).length,
    done: this.todos.filter((t) => t.completed).length,
  });

  displayed = $derived.by(() => {
    const f = this.filter;
    let list = this.todos.filter((t) => {
      if (f.view === "all" && t.completed) return false;
      if (f.view === "today" && (t.completed || !(isToday(t.dueDate) || isOverdue(t.dueDate, t.completed)))) return false;
      if (f.view === "upcoming" && (t.completed || !t.dueDate || isToday(t.dueDate) || isOverdue(t.dueDate, t.completed))) return false;
      if (f.view === "done" && !t.completed) return false;
      if (f.projectId !== null && t.projectId !== f.projectId) return false;
      if (f.tagId !== null && !t.tagIds.includes(f.tagId)) return false;
      if (f.query) {
        const q = f.query.toLowerCase();
        if (!t.title.toLowerCase().includes(q) && !(t.notes ?? "").toLowerCase().includes(q)) return false;
      }
      return true;
    });

    const dir = f.dir === "asc" ? 1 : -1;
    list = [...list].sort((a, b) => {
      switch (f.sort) {
        case "due": {
          const av = a.dueDate ?? "9999";
          const bv = b.dueDate ?? "9999";
          return av < bv ? -dir : av > bv ? dir : 0;
        }
        case "priority":
          return (b.priority - a.priority) * dir;
        case "created":
          return a.createdAt < b.createdAt ? -dir : dir;
        default:
          return (a.sortOrder - b.sortOrder) * dir;
      }
    });
    return list;
  });

  setView(view: ViewId) {
    this.filter.view = view;
    this.filter.projectId = null;
    this.filter.tagId = null;
  }
  setProject(id: number | null) {
    this.filter.projectId = id;
    this.filter.tagId = null;
  }
  setTag(id: number | null) {
    this.filter.tagId = id;
    this.filter.projectId = null;
  }

  #fail(msg: string) {
    this.error = msg;
    setTimeout(() => (this.error = null), 4000);
  }

  // ── 뮤테이션: 낙관적 업데이트 + 실패 롤백 ──

  async add(title: string) {
    const t = title.trim();
    if (!t) return;
    const payload: NewTodoPayload = {
      title: t,
      dueDate: this.filter.view === "today" ? new Date().toISOString() : null,
      projectId: this.filter.projectId,
      sortOrder: (this.todos.at(-1)?.sortOrder ?? 0) + 1000,
    };
    const tempId = -Date.now();
    const now = new Date().toISOString();
    const optimistic: Todo = {
      id: tempId, title: t, notes: null, completed: false,
      dueDate: payload.dueDate ?? null, priority: 0,
      projectId: payload.projectId ?? null, tagIds: [],
      sortOrder: payload.sortOrder!, createdAt: now, updatedAt: now, completedAt: null,
    };
    this.todos = [...this.todos, optimistic];
    try {
      const saved = await api.createTodo(payload);
      this.todos = this.todos.map((x) => (x.id === tempId ? saved : x));
    } catch (e) {
      this.todos = this.todos.filter((x) => x.id !== tempId);
      this.#fail((e as Error).message);
    }
  }

  async toggle(id: number) {
    const prev = this.todos;
    const target = prev.find((t) => t.id === id);
    if (!target) return;
    const next = !target.completed;
    this.todos = prev.map((t) =>
      t.id === id ? { ...t, completed: next, completedAt: next ? new Date().toISOString() : null } : t,
    );
    try {
      const saved = await api.patchTodo(id, { completed: next });
      this.todos = this.todos.map((t) => (t.id === id ? saved : t));
    } catch (e) {
      this.todos = prev;
      this.#fail((e as Error).message);
    }
  }

  async patch(id: number, patch: Partial<Todo>) {
    const prev = this.todos;
    this.todos = prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t));
    try {
      const { title, notes, dueDate, priority, projectId, tagIds, sortOrder } = patch;
      const saved = await api.patchTodo(id, { title, notes, dueDate, priority, projectId, tagIds, sortOrder });
      this.todos = this.todos.map((t) => (t.id === id ? saved : t));
    } catch (e) {
      this.todos = prev;
      this.#fail((e as Error).message);
    }
  }

  #lastDeleted: Todo | null = null;
  async remove(id: number) {
    const prev = this.todos;
    this.#lastDeleted = prev.find((t) => t.id === id) ?? null;
    this.todos = prev.filter((t) => t.id !== id);
    if (this.selectedId === id) this.selectedId = null;
    try {
      await api.deleteTodo(id);
    } catch (e) {
      this.todos = prev;
      this.#fail((e as Error).message);
    }
  }

  async undoRemove() {
    const d = this.#lastDeleted;
    if (!d) return;
    this.#lastDeleted = null;
    try {
      const saved = await api.createTodo({
        title: d.title, notes: d.notes, dueDate: d.dueDate,
        priority: d.priority, projectId: d.projectId, tagIds: d.tagIds, sortOrder: d.sortOrder,
      });
      this.todos = [...this.todos, saved].sort((a, b) => a.sortOrder - b.sortOrder);
    } catch (e) {
      this.#fail((e as Error).message);
    }
  }

  async move(id: number, dir: -1 | 1) {
    const list = this.displayed;
    const idx = list.findIndex((t) => t.id === id);
    const swapIdx = idx + dir;
    if (idx < 0 || swapIdx < 0 || swapIdx >= list.length) return;
    const a = list[idx];
    const b = list[swapIdx];
    const aOrder = a.sortOrder;
    await Promise.all([
      this.patch(a.id, { sortOrder: b.sortOrder }),
      this.patch(b.id, { sortOrder: aOrder }),
    ]);
  }

  setPriority(id: number, priority: Priority) {
    return this.patch(id, { priority });
  }

  async addProject(name: string, color: string) {
    const n = name.trim();
    if (!n) return;
    try {
      const saved = await api.createProject({ name: n, color });
      this.projects = [...this.projects, saved];
    } catch (e) {
      this.#fail((e as Error).message);
    }
  }
}

export const store = new TodoStore();
