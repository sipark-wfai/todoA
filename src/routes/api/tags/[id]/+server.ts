import type { RequestHandler } from "./$types";
import { deleteTag } from "$lib/server/repositories/tag.repository";
import { ok, errorResponse, parseId } from "$lib/server/http";

export const DELETE: RequestHandler = ({ params }) => {
  const id = parseId(params.id);
  if (id === null) return errorResponse("NOT_FOUND", "잘못된 ID", 404);
  return deleteTag(id) ? ok({ ok: true }) : errorResponse("NOT_FOUND", "태그를 찾을 수 없습니다", 404);
};
