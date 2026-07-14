// API 공통 응답 헬퍼 (B4 §4)
import { json } from "@sveltejs/kit";
import type { ZodError } from "zod";

export function ok(data: unknown, status = 200) {
  return json(data, { status });
}

export function errorResponse(
  code: string,
  message: string,
  status: number,
  fields?: Record<string, string>,
) {
  return json({ error: { code, message, ...(fields ? { fields } : {}) } }, { status });
}

export function validationError(err: ZodError) {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    fields[issue.path.join(".") || "_"] = issue.message;
  }
  return errorResponse("VALIDATION_ERROR", "입력값이 올바르지 않습니다", 400, fields);
}

export function parseId(param: string | undefined): number | null {
  const n = Number(param);
  return Number.isInteger(n) && n > 0 ? n : null;
}
