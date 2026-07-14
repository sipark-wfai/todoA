// 서버 입력 검증 (B4 §5, SEC-1)
import { z } from "zod";

const isoDate = z
  .string()
  .refine((v) => !Number.isNaN(Date.parse(v)), "유효한 날짜가 아닙니다");

export const newTodoSchema = z.object({
  title: z.string().trim().min(1).max(255),
  notes: z.string().max(10000).nullable().optional(),
  dueDate: isoDate.nullable().optional(),
  priority: z.number().int().min(0).max(3).optional(),
  projectId: z.number().int().positive().nullable().optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
  sortOrder: z.number().optional(),
});

export const patchTodoSchema = z.object({
  title: z.string().trim().min(1).max(255).optional(),
  notes: z.string().max(10000).nullable().optional(),
  completed: z.boolean().optional(),
  dueDate: isoDate.nullable().optional(),
  priority: z.number().int().min(0).max(3).optional(),
  projectId: z.number().int().positive().nullable().optional(),
  tagIds: z.array(z.number().int().positive()).optional(),
  sortOrder: z.number().optional(),
});

export const newProjectSchema = z.object({
  name: z.string().trim().min(1).max(100),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const patchProjectSchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export const newTagSchema = z.object({
  name: z.string().trim().min(1).max(50),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
});

export type NewTodoInput = z.infer<typeof newTodoSchema>;
export type PatchTodoInput = z.infer<typeof patchTodoSchema>;
