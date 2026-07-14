import type { RequestHandler } from "./$types";
import { getTodo, updateTodo, deleteTodo } from "$lib/server/repositories/todo.repository";
import { patchTodoSchema } from "$lib/server/validation";
import { ok, errorResponse, validationError, parseId } from "$lib/server/http";

export const GET: RequestHandler = ({ params }) => {
  const id = parseId(params.id);
  if (id === null) return errorResponse("NOT_FOUND", "잘못된 ID", 404);
  const todo = getTodo(id);
  return todo ? ok(todo) : errorResponse("NOT_FOUND", "할 일을 찾을 수 없습니다", 404);
};

export const PATCH: RequestHandler = async ({ params, request }) => {
  const id = parseId(params.id);
  if (id === null) return errorResponse("NOT_FOUND", "잘못된 ID", 404);
  const body = await request.json().catch(() => ({}));
  const parsed = patchTodoSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  const updated = updateTodo(id, parsed.data);
  return updated ? ok(updated) : errorResponse("NOT_FOUND", "할 일을 찾을 수 없습니다", 404);
};

export const DELETE: RequestHandler = ({ params }) => {
  const id = parseId(params.id);
  if (id === null) return errorResponse("NOT_FOUND", "잘못된 ID", 404);
  const removed = deleteTodo(id);
  return removed
    ? ok({ ok: true })
    : errorResponse("NOT_FOUND", "할 일을 찾을 수 없습니다", 404);
};
