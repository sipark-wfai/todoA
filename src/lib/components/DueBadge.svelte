<script lang="ts">
  import { formatDue, isOverdue, isToday } from "$lib/date";

  let { dueDate, completed = false }: { dueDate: string | null; completed?: boolean } = $props();

  const overdue = $derived(isOverdue(dueDate, completed));
  const today = $derived(isToday(dueDate));
</script>

{#if dueDate}
  <span class="badge" class:overdue class:today>
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
    {formatDue(dueDate)}
  </span>
{/if}

<style>
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: var(--fs-xs);
    color: var(--text-muted);
    white-space: nowrap;
  }
  .today {
    color: var(--accent);
  }
  .overdue {
    color: var(--danger);
    font-weight: 600;
  }
</style>
