<script lang="ts">
  import { store } from "$lib/stores/todos.svelte";
  import TaskItem from "./TaskItem.svelte";

  const list = $derived(store.displayed);
</script>

{#if list.length === 0}
  <div class="empty">
    <div class="mark" aria-hidden="true">✓</div>
    <p class="t1">할 일이 없어요</p>
    <p class="t2">위 입력창에서 새 할 일을 추가해보세요.</p>
  </div>
{:else}
  <ul class="list" role="list">
    {#each list as todo (todo.id)}
      <TaskItem {todo} selected={store.selectedId === todo.id} />
    {/each}
  </ul>
{/if}

<style>
  .list {
    list-style: none;
    margin: 0;
    padding: 0;
    overflow-y: auto;
  }
  .empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    padding: var(--space-8);
    color: var(--text-muted);
    text-align: center;
    height: 100%;
  }
  .mark {
    width: 56px;
    height: 56px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    background: var(--surface-2);
    color: var(--success);
    font-size: 28px;
  }
  .t1 {
    font-size: var(--fs-lg);
    color: var(--text);
    margin: var(--space-2) 0 0;
  }
  .t2 {
    margin: 0;
    font-size: var(--fs-sm);
  }
</style>
