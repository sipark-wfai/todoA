<script lang="ts">
  import type { Todo } from "$lib/types";
  import { store } from "$lib/stores/todos.svelte";
  import DueBadge from "./DueBadge.svelte";
  import PriorityDot from "./PriorityDot.svelte";
  import TagChip from "./TagChip.svelte";

  let { todo, selected = false }: { todo: Todo; selected?: boolean } = $props();

  const tags = $derived(store.tags.filter((t) => todo.tagIds.includes(t.id)));
  const project = $derived(store.projects.find((p) => p.id === todo.projectId) ?? null);

  function select() {
    store.selectedId = todo.id;
  }
  function onRowKey(e: KeyboardEvent) {
    if (e.key === "Enter") {
      e.preventDefault();
      select();
    } else if (e.key === " ") {
      e.preventDefault();
      store.toggle(todo.id);
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      store.remove(todo.id);
    } else if (e.altKey && e.key === "ArrowUp") {
      e.preventDefault();
      store.move(todo.id, -1);
    } else if (e.altKey && e.key === "ArrowDown") {
      e.preventDefault();
      store.move(todo.id, 1);
    }
  }
</script>

<li class="row" class:selected class:completed={todo.completed} role="listitem">
  <input
    type="checkbox"
    class="check"
    checked={todo.completed}
    onclick={(e) => {
      e.stopPropagation();
      store.toggle(todo.id);
    }}
    aria-label={todo.completed ? "완료 취소" : "완료로 표시"}
  />

  <button class="body" onclick={select} onkeydown={onRowKey} aria-pressed={selected}>
    <span class="title-line">
      <PriorityDot priority={todo.priority} />
      <span class="title">{todo.title}</span>
    </span>
    <span class="meta">
      <DueBadge dueDate={todo.dueDate} completed={todo.completed} />
      {#if project}
        <span class="project" style="--pc:{project.color}">● {project.name}</span>
      {/if}
      {#each tags as tag (tag.id)}
        <TagChip {tag} />
      {/each}
    </span>
  </button>

  <span class="actions">
    <button class="icon" title="위로 이동" aria-label="위로 이동" onclick={() => store.move(todo.id, -1)}>▲</button>
    <button class="icon" title="아래로 이동" aria-label="아래로 이동" onclick={() => store.move(todo.id, 1)}>▼</button>
    <button class="icon danger" title="삭제" aria-label="삭제" onclick={() => store.remove(todo.id)}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
    </button>
  </span>
</li>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--border);
    min-height: 52px;
  }
  .row:hover {
    background: var(--surface);
  }
  .row.selected {
    background: var(--accent-weak);
  }
  .check {
    width: 20px;
    height: 20px;
    flex: none;
    accent-color: var(--accent);
    cursor: pointer;
  }
  .body {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
    background: none;
    border: 0;
    padding: 4px 0;
    text-align: left;
    color: inherit;
  }
  .title-line {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-width: 0;
  }
  .title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: var(--fs-md);
  }
  .completed .title {
    text-decoration: line-through;
  }
  .completed {
    opacity: 0.55;
  }
  .meta {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    flex-wrap: wrap;
  }
  .project {
    font-size: var(--fs-xs);
    color: var(--pc);
  }
  .actions {
    display: flex;
    gap: 2px;
    opacity: 0;
    transition: opacity 0.12s;
  }
  .row:hover .actions,
  .row:focus-within .actions {
    opacity: 1;
  }
  .icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--text-muted);
    font-size: var(--fs-xs);
  }
  .icon:hover {
    background: var(--surface-2);
    color: var(--text);
  }
  .icon.danger:hover {
    color: var(--danger);
  }
  /* 터치 타깃 확보 (모바일) */
  @media (max-width: 640px) {
    .actions {
      opacity: 1;
    }
    .icon {
      width: 44px;
      height: 44px;
    }
  }
</style>
