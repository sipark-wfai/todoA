<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";
  let value = $state("");

  function submit(e?: Event) {
    e?.preventDefault();
    const v = value.trim();
    if (!v) return;
    store.add(v);
    value = ""; // 연속 입력 (UC-1)
  }

  function onKeydown(e: KeyboardEvent) {
    if (e.key === "Enter") submit(e);
  }
</script>

<form class="quick" onsubmit={submit}>
  <span class="plus" aria-hidden="true">+</span>
  <input
    bind:value
    class="input"
    type="text"
    placeholder="빠른 추가 — 할 일을 입력하고 Enter"
    aria-label="빠른 할 일 추가"
    onkeydown={onKeydown}
  />
  <kbd class="hint">⏎</kbd>
</form>

<style>
  .quick {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    border-bottom: 1px solid var(--border);
    background: var(--bg);
  }
  .plus {
    color: var(--text-muted);
    font-size: var(--fs-lg);
    width: 20px;
    text-align: center;
  }
  .input {
    flex: 1;
    border: 0;
    background: none;
    color: var(--text);
    font: inherit;
    padding: 6px 0;
  }
  .input:focus {
    outline: none;
  }
  .input::placeholder {
    color: var(--text-muted);
  }
  .hint {
    font-size: var(--fs-xs);
    color: var(--text-muted);
    background: var(--surface-2);
    padding: 2px 6px;
    border-radius: var(--radius-sm);
  }
</style>
