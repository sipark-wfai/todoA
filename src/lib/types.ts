// 도메인 타입 (B2 데이터모델 기반)

export type Priority = 0 | 1 | 2 | 3; // none / low / medium / high

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface Project {
  id: number;
  name: string;
  color: string;
}

export interface Todo {
  id: number;
  title: string;
  notes: string | null;
  completed: boolean;
  dueDate: string | null; // ISO8601 UTC
  priority: Priority;
  projectId: number | null;
  tagIds: number[];
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export type ViewId = "all" | "today" | "upcoming" | "done";

export type SortKey = "due" | "priority" | "created" | "manual";

export const PRIORITY_LABEL: Record<Priority, string> = {
  0: "없음",
  1: "낮음",
  2: "보통",
  3: "높음",
};
