import { describe, it, expect } from "vitest";
import { formatDue, isOverdue, isToday, toDateInput, fromDateInput } from "./date";

function iso(offsetDays: number): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString();
}

describe("isToday", () => {
  it("오늘 날짜면 true", () => {
    expect(isToday(iso(0))).toBe(true);
  });
  it("내일/어제면 false", () => {
    expect(isToday(iso(1))).toBe(false);
    expect(isToday(iso(-1))).toBe(false);
  });
  it("null이면 false", () => {
    expect(isToday(null)).toBe(false);
  });
});

describe("isOverdue", () => {
  it("과거 마감이고 미완료면 true", () => {
    expect(isOverdue(iso(-1), false)).toBe(true);
  });
  it("완료된 항목은 지났어도 false", () => {
    expect(isOverdue(iso(-1), true)).toBe(false);
  });
  it("오늘/미래는 false", () => {
    expect(isOverdue(iso(0), false)).toBe(false);
    expect(isOverdue(iso(3), false)).toBe(false);
  });
  it("null이면 false", () => {
    expect(isOverdue(null, false)).toBe(false);
  });
});

describe("formatDue", () => {
  it("상대 라벨", () => {
    expect(formatDue(iso(0))).toBe("오늘");
    expect(formatDue(iso(1))).toBe("내일");
    expect(formatDue(iso(-1))).toBe("어제");
    expect(formatDue(iso(-3))).toBe("3일 지남");
    expect(formatDue(iso(2))).toBe("2일 후");
  });
  it("null이면 빈 문자열", () => {
    expect(formatDue(null)).toBe("");
  });
});

describe("date input 변환 왕복", () => {
  it("toDateInput → fromDateInput 왕복 시 같은 날짜", () => {
    const input = toDateInput(iso(0));
    expect(input).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const back = fromDateInput(input);
    expect(toDateInput(back)).toBe(input);
  });
  it("빈 값 처리", () => {
    expect(toDateInput(null)).toBe("");
    expect(fromDateInput("")).toBe(null);
  });
});
