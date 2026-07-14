<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";

  // 삭제 감지용 Undo 토스트 (S4)
  let visible = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let prevCount = $state(store.todos.length);

  $effect(() => {
    const c = store.todos.length;
    if (c < prevCount) {
      visible = true;
      clearTimeout(timer);
      timer = setTimeout(() => (visible = false), 5000);
    }
    prevCount = c;
  });

  function undo() {
    store.undoRemove();
    visible = false;
  }
</script>

{#if store.error}
  <div class="toast error" role="alert" aria-live="assertive">
    <span>⚠ {store.error}</span>
  </div>
{:else if visible}
  <div class="toast" role="status" aria-live="polite">
    <span>할 일이 삭제되었습니다</span>
    <button class="undo" onclick={undo}>실행취소</button>
  </div>
{/if}

<style>
  .toast {
    position: fixed;
    left: 50%;
    bottom: var(--space-6);
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: var(--space-4);
    padding: var(--space-3) var(--space-4);
    background: var(--text);
    color: var(--bg);
    border-radius: var(--radius-md);
    box-shadow: var(--shadow-md);
    font-size: var(--fs-sm);
    z-index: 50;
  }
  .toast.error {
    background: var(--danger);
    color: #fff;
  }
  .undo {
    border: 0;
    background: none;
    color: var(--accent);
    font-weight: 600;
    font-size: var(--fs-sm);
  }
  @media (max-width: 640px) {
    .toast {
      left: var(--space-4);
      right: var(--space-4);
      transform: none;
      bottom: 80px;
      justify-content: space-between;
    }
  }
</style>
