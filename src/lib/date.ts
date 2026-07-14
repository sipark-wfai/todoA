// 날짜 표시 유틸 (ISO8601 UTC → 로컬 표시)

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function isOverdue(dueDate: string | null, completed: boolean): boolean {
  if (!dueDate || completed) return false;
  return startOfDay(new Date(dueDate)) < startOfDay(new Date());
}

export function isToday(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return startOfDay(new Date(dueDate)).getTime() === startOfDay(new Date()).getTime();
}

/** 사람이 읽는 상대/절대 라벨 */
export function formatDue(dueDate: string | null): string {
  if (!dueDate) return "";
  const due = startOfDay(new Date(dueDate));
  const today = startOfDay(new Date());
  const diff = Math.round((due.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return "오늘";
  if (diff === 1) return "내일";
  if (diff === -1) return "어제";
  if (diff < 0) return `${-diff}일 지남`;
  if (diff < 7) return `${diff}일 후`;
  return due.toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}

/** input[type=date] 용 yyyy-mm-dd (로컬) */
export function toDateInput(dueDate: string | null): string {
  if (!dueDate) return "";
  const d = new Date(dueDate);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** yyyy-mm-dd (로컬) → ISO8601 UTC */
export function fromDateInput(value: string): string | null {
  if (!value) return null;
  return new Date(value + "T00:00:00").toISOString();
}
