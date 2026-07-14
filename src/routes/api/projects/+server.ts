import type { RequestHandler } from "./$types";
import { listProjects, createProject } from "$lib/server/repositories/project.repository";
import { newProjectSchema } from "$lib/server/validation";
import { ok, validationError } from "$lib/server/http";

export const GET: RequestHandler = () => ok(listProjects());

export const POST: RequestHandler = async ({ request }) => {
  const body = await request.json().catch(() => ({}));
  const parsed = newProjectSchema.safeParse(body);
  if (!parsed.success) return validationError(parsed.error);
  return ok(createProject(parsed.data), 201);
};
