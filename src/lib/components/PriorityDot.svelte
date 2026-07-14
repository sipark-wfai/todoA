<script lang="ts">
  import type { Priority } from "$lib/types";
  import { PRIORITY_LABEL } from "$lib/types";

  let { priority }: { priority: Priority } = $props();

  const color = $derived(
    priority === 3 ? "var(--danger)" : priority === 2 ? "var(--warning)" : priority === 1 ? "var(--text-muted)" : "transparent",
  );
</script>

{#if priority > 0}
  <span class="dot" style="background:{color}" title="우선순위: {PRIORITY_LABEL[priority]}">
    <span class="sr-only">우선순위: {PRIORITY_LABEL[priority]}</span>
  </span>
{/if}

<style>
  .dot {
    display: inline-block;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    flex: none;
  }
</style>
