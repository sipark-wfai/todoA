import type { RequestHandler } from "./$types";
import { listTodos, createTodo } from "$lib/server/repositories/todo.repository";
import { newTodoSchema } from "$lib/server/validation";
import { ok, validationError } from "$lib/server/http";

export const GET: RequestHandler = () => {
  return ok(listTodos());
};

export const POST: RequestHandler = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const parsed = newTodoSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  return ok(createTodo(parsed.data), 201);
};
