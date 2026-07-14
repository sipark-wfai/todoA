<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";
  import { toDateInput, fromDateInput } from "$lib/date";
  import type { Priority } from "$lib/types";
  import { PRIORITY_LABEL } from "$lib/types";

  const todo = $derived(store.selected);
  const priorities: Priority[] = [0, 1, 2, 3];

  function close() {
    store.selectedId = null;
  }
  function onKey(e: KeyboardEvent) {
    if (e.key === "Escape") close();
  }
</script>

<svelte:window onkeydown={onKey} />

{#if todo}
  <aside class="panel" aria-label="할 일 상세">
    <div class="head">
      <span class="h-title">할 일 편집</span>
      <button class="x" onclick={close} aria-label="패널 닫기">✕</button>
    </div>

    <div class="body">
      <label class="field">
        <span class="lbl">제목</span>
        <input
          class="text"
          value={todo.title}
          oninput={(e) => store.patch(todo.id, { title: e.currentTarget.value })}
        />
      </label>

      <label class="field">
        <span class="lbl">메모</span>
        <textarea
          class="text area"
          rows="3"
          value={todo.notes ?? ""}
          oninput={(e) => store.patch(todo.id, { notes: e.currentTarget.value || null })}
        ></textarea>
      </label>

      <label class="field">
        <span class="lbl">마감일</span>
        <input
          class="text"
          type="date"
          value={toDateInput(todo.dueDate)}
          oninput={(e) => store.patch(todo.id, { dueDate: fromDateInput(e.currentTarget.value) })}
        />
      </label>

      <div class="field">
        <span class="lbl">우선순위</span>
        <div class="seg" role="group" aria-label="우선순위">
          {#each priorities as p}
            <button
              class="seg-btn"
              class:active={todo.priority === p}
              aria-pressed={todo.priority === p}
              onclick={() => store.setPriority(todo.id, p)}
            >{PRIORITY_LABEL[p]}</button>
          {/each}
        </div>
      </div>

      <label class="field">
        <span class="lbl">프로젝트</span>
        <select
          class="text"
          value={todo.projectId ?? ""}
          onchange={(e) => store.patch(todo.id, { projectId: e.currentTarget.value ? Number(e.currentTarget.value) : null })}
        >
          <option value="">없음</option>
          {#each store.projects as p (p.id)}
            <option value={p.id}>{p.name}</option>
          {/each}
        </select>
      </label>

      <div class="field">
        <span class="lbl">태그</span>
        <div class="tag-pick">
          {#each store.tags as t (t.id)}
            <button
              class="tp"
              class:on={todo.tagIds.includes(t.id)}
              style="--tc:{t.color}"
              aria-pressed={todo.tagIds.includes(t.id)}
              onclick={() =>
                store.patch(todo.id, {
                  tagIds: todo.tagIds.includes(t.id)
                    ? todo.tagIds.filter((x) => x !== t.id)
                    : [...todo.tagIds, t.id],
                })}
            ><span class="tp-dot"></span>#{t.name}</button>
          {/each}
        </div>
      </div>
    </div>

    <div class="foot">
      <button class="del" onclick={() => store.remove(todo.id)}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" /></svg>
        삭제
      </button>
    </div>
  </aside>
{/if}

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    background: var(--bg);
    border-left: 1px solid var(--border);
  }
  .head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: var(--space-4);
    border-bottom: 1px solid var(--border);
  }
  .h-title {
    font-weight: 600;
  }
  .x {
    width: 34px;
    height: 34px;
    border: 0;
    border-radius: var(--radius-sm);
    background: none;
    color: var(--text-muted);
    font-size: var(--fs-md);
  }
  .x:hover {
    background: var(--surface);
    color: var(--text);
  }
  .body {
    flex: 1;
    overflow-y: auto;
    padding: var(--space-4);
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }
  .lbl {
    font-size: var(--fs-xs);
    color: var(--text-muted);
  }
  .text {
    font: inherit;
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: var(--surface);
    color: var(--text);
    width: 100%;
  }
  .text:focus {
    outline: none;
    border-color: var(--accent);
  }
  .area {
    resize: vertical;
  }
  .seg {
    display: flex;
    gap: 4px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    padding: 3px;
  }
  .seg-btn {
    flex: 1;
    border: 0;
    background: none;
    color: var(--text-muted);
    padding: 7px 0;
    border-radius: var(--radius-sm);
    font-size: var(--fs-sm);
  }
  .seg-btn.active {
    background: var(--accent);
    color: var(--accent-contrast);
  }
  .tag-pick {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
  .tp {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 4px 10px;
    border-radius: 999px;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--text-muted);
    font-size: var(--fs-xs);
  }
  .tp.on {
    border-color: var(--tc);
    color: var(--text);
    background: var(--surface-2);
  }
  .tp-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--tc);
  }
  .foot {
    padding: var(--space-4);
    border-top: 1px solid var(--border);
  }
  .del {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-4);
    border: 1px solid var(--border);
    border-radius: var(--radius-md);
    background: none;
    color: var(--danger);
    font-size: var(--fs-sm);
  }
  .del:hover {
    background: var(--surface);
  }
</style>
