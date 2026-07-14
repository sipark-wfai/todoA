<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";
  import type { ViewId } from "$lib/types";

  const tabs: { id: ViewId; label: string; icon: string }[] = [
    { id: "all", label: "전체", icon: "M4 6h16M4 12h16M4 18h16" },
    { id: "today", label: "오늘", icon: "M12 8v4l3 2M12 3a9 9 0 100 18 9 9 0 000-18z" },
    { id: "upcoming", label: "예정", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" },
    { id: "done", label: "완료", icon: "M20 6L9 17l-5-5" },
  ];
</script>

<nav class="tabs" aria-label="뷰 전환">
  {#each tabs as t (t.id)}
    <button
      class="tab"
      class:active={store.filter.view === t.id && store.filter.projectId === null && store.filter.tagId === null}
      aria-current={store.filter.view === t.id ? "page" : undefined}
      onclick={() => store.setView(t.id)}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d={t.icon} /></svg>
      <span>{t.label}</span>
      {#if store.counts[t.id] > 0}<span class="dot"></span>{/if}
    </button>
  {/each}
</nav>

<style>
  .tabs {
    display: none;
    border-top: 1px solid var(--border);
    background: var(--bg);
  }
  .tab {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: var(--space-2) 0;
    min-height: 56px;
    border: 0;
    background: none;
    color: var(--text-muted);
    font-size: var(--fs-xs);
    position: relative;
  }
  .tab.active {
    color: var(--accent);
  }
  .dot {
    position: absolute;
    top: 6px;
    right: 50%;
    margin-right: -14px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--accent);
  }
  @media (max-width: 1024px) {
    .tabs {
      display: flex;
    }
  }
</style>
