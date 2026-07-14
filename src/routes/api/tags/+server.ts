import type { RequestHandler } from "./$types";
import { listTags, createTag } from "$lib/server/repositories/tag.repository";
import { newTagSchema } from "$lib/server/validation";
import { ok, errorResponse, validationError } from "$lib/server/http";

export const GET: RequestHandler = () => ok(listTags());

export const POST: RequestHandler = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const parsed = newTagSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  try {
    return ok(createTag(parsed.data), 201);
  } catch {
    return errorResponse("CONFLICT", "이미 존재하는 태그입니다", 409);
  }
};
