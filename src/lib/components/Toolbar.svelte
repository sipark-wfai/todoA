<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";
  import { theme } from "$lib/stores/theme.svelte";
  import type { SortKey } from "$lib/types";

  let { onmenu }: { onmenu?: () => void } = $props();

  const sortLabels: Record<SortKey, string> = {
    manual: "수동",
    due: "마감일",
    priority: "우선순위",
    created: "생성일",
  };

  const viewTitle = $derived(
    store.filter.projectId !== null
      ? store.projects.find((p) => p.id === store.filter.projectId)?.name ?? ""
      : store.filter.tagId !== null
        ? "#" + (store.tags.find((t) => t.id === store.filter.tagId)?.name ?? "")
        : { all: "전체", today: "오늘", upcoming: "예정", done: "완료" }[store.filter.view],
  );
</script>

<header class="bar">
  <button class="menu" aria-label="메뉴 열기" onclick={onmenu}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
  </button>

  <h1 class="title">{viewTitle}</h1>

  <div class="search">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
    <input
      type="search"
      placeholder="검색"
      bind:value={store.filter.query}
      aria-label="할 일 검색"
    />
  </div>

  <label class="sort">
    <span class="sr-only">정렬 기준</span>
    <select bind:value={store.filter.sort}>
      {#each Object.entries(sortLabels) as [k, v]}
        <option value={k}>{v}</option>
      {/each}
    </select>
  </label>

  <button
    class="theme"
    onclick={() => theme.toggle()}
    aria-label={theme.current === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환"}
    title="테마 전환"
  >
    {#if theme.current === "dark"}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></svg>
    {:else}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /></svg>
    {/if}
  </button>
</header>

<style>
  .bar {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--border);
    background: var(--bg);
  }
  .title {
    font-size: var(--fs-lg);
    font-weight: 700;
    margin: 0;
    white-space: nowrap;
  }
  .menu {
    display: none;
    background: none;
    border: 0;
    color: var(--text);
    width: 40px;
    height: 40px;
    border-radius: var(--radius-sm);
  }
  .menu:hover {
    background: var(--surface);
  }
  .search {
    margin-left: auto;
    display: flex;
    align-items: center;
    gap: var(--space-2);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 6px var(--space-3);
    color: var(--text-muted);
    min-width: 140px;
  }
  .search:focus-within {
    border-color: var(--accent);
  }
  .search input {
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    width: 100%;
  }
  .search input:focus {
    outline: none;
  }
  .sort select {
    font: inherit;
    padding: 7px var(--space-3);
    border-radius: var(--radius-md);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text);
  }
  .theme {
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    color: var(--text);
  }
  .theme:hover {
    background: var(--surface-2);
  }
  @media (max-width: 1024px) {
    .menu {
      display: grid;
      place-items: center;
    }
  }
  @media (max-width: 640px) {
    .title {
      display: none;
    }
    .search {
      min-width: 0;
    }
  }
</style>
