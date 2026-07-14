// Tag 리포지토리
import { eq } from "drizzle-orm";
import { db } from "../db";
import { tags } from "../db/schema";
import type { Tag } from "$lib/types";

type TagRow = typeof tags.$inferSelect;
function toDto(r: TagRow): Tag {
  return { id: r.id, name: r.name, color: r.color };
}

export function listTags(): Tag[] {
  return db.select().from(tags).all().map(toDto);
}

export function createTag(input: { name: string; color?: string }): Tag {
  const row = db
    .insert(tags)
    .values({
      name: input.name,
      color: input.color ?? "#888888",
      createdAt: new Date().toISOString(),
    })
    .returning()
    .get();
  return toDto(row);
}

export function deleteTag(id: number): boolean {
  const res = db.delete(tags).where(eq(tags.id, id)).run();
  return res.changes > 0;
}
