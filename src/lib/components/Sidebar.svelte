<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";
  import type { ViewId } from "$lib/types";

  let { onnavigate }: { onnavigate?: () => void } = $props();

  const views: { id: ViewId; label: string; icon: string }[] = [
    { id: "all", label: "전체", icon: "M4 6h16M4 12h16M4 18h16" },
    { id: "today", label: "오늘", icon: "M12 8v4l3 2M12 3a9 9 0 100 18 9 9 0 000-18z" },
    { id: "upcoming", label: "예정", icon: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z" },
    { id: "done", label: "완료", icon: "M20 6L9 17l-5-5" },
  ];

  function pickView(v: ViewId) {
    store.setView(v);
    onnavigate?.();
  }

  const palette = ["#3b82f6", "#22c55e", "#a855f7", "#ef4444", "#f59e0b", "#06b6d4", "#ec4899"];
  let adding = $state(false);
  let newName = $state("");

  async function submitProject(e: Event) {
    e.preventDefault();
    const color = palette[store.projects.length % palette.length];
    await store.addProject(newName, color);
    newName = "";
    adding = false;
  }
</script>

<nav class="side" aria-label="뷰 및 필터">
  <div class="brand">
    <span class="logo">✓</span> todoA
  </div>

  <ul class="group" aria-label="뷰">
    {#each views as v (v.id)}
      <li>
        <button
          class="nav"
          class:active={store.filter.view === v.id && store.filter.projectId === null && store.filter.tagId === null}
          aria-current={store.filter.view === v.id ? "page" : undefined}
          onclick={() => pickView(v.id)}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d={v.icon} /></svg>
          <span class="label">{v.label}</span>
          {#if store.counts[v.id] > 0}<span class="count">{store.counts[v.id]}</span>{/if}
        </button>
      </li>
    {/each}
  </ul>

  <div class="section-title">프로젝트</div>
  <ul class="group">
    {#each store.projects as p (p.id)}
      <li>
        <button class="nav" class:active={store.filter.projectId === p.id} onclick={() => { store.setProject(p.id); onnavigate?.(); }}>
          <span class="pdot" style="background:{p.color}"></span>
          <span class="label">{p.name}</span>
        </button>
      </li>
    {/each}
    {#if adding}
      <li>
        <form class="add-form" onsubmit={submitProject}>
          <input
            class="add-input"
            bind:value={newName}
            placeholder="프로젝트 이름"
            aria-label="새 프로젝트 이름"
            onkeydown={(e) => e.key === "Escape" && (adding = false)}
          />
        </form>
      </li>
    {:else}
      <li>
        <button class="nav muted" onclick={() => (adding = true)}>
          <span class="pdot ghost">+</span><span class="label">프로젝트 추가</span>
        </button>
      </li>
    {/if}
  </ul>

  <div class="section-title">태그</div>
  <div class="tags">
    {#each store.tags as t (t.id)}
      <button class="tag" class:active={store.filter.tagId === t.id} onclick={() => { store.setTag(t.id); onnavigate?.(); }} style="--tc:{t.color}">
        <span class="tdot"></span>#{t.name}
      </button>
    {/each}
  </div>
</nav>

<style>
  .side {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-4);
    height: 100%;
    background: var(--surface);
    border-right: 1px solid var(--border);
    overflow-y: auto;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--fs-lg);
    font-weight: 700;
    padding: var(--space-2) var(--space-2) var(--space-4);
  }
  .logo {
    display: grid;
    place-items: center;
    width: 26px;
    height: 26px;
    border-radius: var(--radius-sm);
    background: var(--accent);
    color: var(--accent-contrast);
    font-size: var(--fs-sm);
  }
  .group {
    list-style: none;
    margin: 0 0 var(--space-2);
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .nav {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-2) var(--space-3);
    border: 0;
    border-radius: var(--radius-md);
    background: none;
    color: var(--text);
    font-size: var(--fs-sm);
    min-height: 40px;
  }
  .nav:hover {
    background: var(--surface-2);
  }
  .nav.active {
    background: var(--accent-weak);
    color: var(--accent);
    font-weight: 600;
  }
  .nav.muted {
    color: var(--text-muted);
  }
  .label {
    flex: 1;
    text-align: left;
  }
  .count {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    background: var(--surface-2);
    border-radius: 999px;
    padding: 1px 8px;
    min-width: 22px;
    text-align: center;
  }
  .nav.active .count {
    background: var(--accent);
    color: var(--accent-contrast);
  }
  .pdot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: none;
  }
  .pdot.ghost {
    display: grid;
    place-items: center;
    width: 10px;
    height: 10px;
    color: var(--text-muted);
    font-size: 12px;
  }
  .add-form {
    padding: 2px var(--space-3);
  }
  .add-input {
    width: 100%;
    font: inherit;
    font-size: var(--fs-sm);
    padding: 8px var(--space-3);
    border: 1px solid var(--accent);
    border-radius: var(--radius-md);
    background: var(--bg);
    color: var(--text);
  }
  .add-input:focus {
    outline: none;
  }
  .section-title {
    font-size: var(--fs-xs);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    color: var(--text-muted);
    padding: var(--space-3) var(--space-3) var(--space-1);
  }
  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0 var(--space-2);
  }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 3px 10px;
    border-radius: 999px;
    border: 1px solid transparent;
    background: var(--surface-2);
    color: var(--text-muted);
    font-size: var(--fs-xs);
  }
  .tag.active {
    border-color: var(--tc);
    color: var(--text);
  }
  .tdot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--tc);
  }
</style>
