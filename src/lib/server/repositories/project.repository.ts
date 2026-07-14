// Project 리포지토리
import { eq } from "drizzle-orm";
import { db } from "../db";
import { projects } from "../db/schema";
import type { Project } from "$lib/types";

type ProjectRow = typeof projects.$inferSelect;
function toDto(r: ProjectRow): Project {
  return { id: r.id, name: r.name, color: r.color };
}

export function listProjects(): Project[] {
  return db.select().from(projects).all().map(toDto);
}

export function createProject(input: { name: string; color?: string }): Project {
  const row = db
    .insert(projects)
    .values({
      name: input.name,
      color: input.color ?? "#888888",
      sortOrder: Date.now(),
      createdAt: new Date().toISOString(),
    })
    .returning()
    .get();
  return toDto(row);
}

export function updateProject(id: number, patch: { name?: string; color?: string }): Project | null {
  const values: Partial<ProjectRow> = {};
  if (patch.name !== undefined) values.name = patch.name;
  if (patch.color !== undefined) values.color = patch.color;
  const row = db.update(projects).set(values).where(eq(projects.id, id)).returning().get();
  return row ? toDto(row) : null;
}

export function deleteProject(id: number): boolean {
  // FK: todos.project_id ON DELETE SET NULL (B2)
  const res = db.delete(projects).where(eq(projects.id, id)).run();
  return res.changes > 0;
}
