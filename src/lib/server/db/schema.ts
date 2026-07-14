// Drizzle 스키마 (B2 데이터모델)
import { sqliteTable, integer, text, real, primaryKey, index } from "drizzle-orm/sqlite-core";

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  color: text("color").notNull().default("#888888"),
  sortOrder: real("sort_order").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const tags = sqliteTable("tags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  color: text("color").notNull().default("#888888"),
  createdAt: text("created_at").notNull(),
});

export const todos = sqliteTable(
  "todos",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    title: text("title").notNull(),
    notes: text("notes"),
    completed: integer("completed", { mode: "boolean" }).notNull().default(false),
    dueDate: text("due_date"),
    priority: integer("priority").notNull().default(0),
    projectId: integer("project_id").references(() => projects.id, { onDelete: "set null" }),
    sortOrder: real("sort_order").notNull().default(0),
    createdAt: text("created_at").notNull(),
    updatedAt: text("updated_at").notNull(),
    completedAt: text("completed_at"),
  },
  (t) => ({
    completedIdx: index("idx_todos_completed").on(t.completed),
    dueDateIdx: index("idx_todos_due_date").on(t.dueDate),
    projectIdx: index("idx_todos_project").on(t.projectId),
    sortIdx: index("idx_todos_sort").on(t.sortOrder),
  }),
);

export const todoTags = sqliteTable(
  "todo_tags",
  {
    todoId: integer("todo_id")
      .notNull()
      .references(() => todos.id, { onDelete: "cascade" }),
    tagId: integer("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (t) => ({
    pk: primaryKey({ columns: [t.todoId, t.tagId] }),
    tagIdx: index("idx_todo_tags_tag").on(t.tagId),
  }),
);
