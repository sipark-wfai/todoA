import type { RequestHandler } from "./$types";
import { updateProject, deleteProject } from "$lib/server/repositories/project.repository";
import { patchProjectSchema } from "$lib/server/validation";
import { ok, errorResponse, validationError, parseId } from "$lib/server/http";

export const PATCH: RequestHandler = async ({ params, request }) => {
  const id = parseId(params.id);
  if (id === null) return errorResponse("NOT_FOUND", "잘못된 ID", 404);
  const body = await request.json().catch(() => ({}));
  const parsed = patchProjectSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  const updated = updateProject(id, parsed.data);
  return updated ? ok(updated) : errorResponse("NOT_FOUND", "프로젝트를 찾을 수 없습니다", 404);
};

export const DELETE: RequestHandler = ({ params }) => {
  const id = parseId(params.id);
  if (id === null) return errorResponse("NOT_FOUND", "잘못된 ID", 404);
  return deleteProject(id)
    ? ok({ ok: true })
    : errorResponse("NOT_FOUND", "프로젝트를 찾을 수 없습니다", 404);
};
