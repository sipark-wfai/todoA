<script lang="ts">
  import type { Tag } from "$lib/types";
  let { tag, active = false, onclick }: { tag: Tag; active?: boolean; onclick?: () => void } = $props();
</script>

{#if onclick}
  <button class="chip" class:active {onclick} style="--chip:{tag.color}">
    <span class="swatch"></span>#{tag.name}
  </button>
{:else}
  <span class="chip static" style="--chip:{tag.color}">#{tag.name}</span>
{/if}

<style>
  .chip {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 2px 8px;
    border-radius: 999px;
    background: var(--surface-2);
    color: var(--text-muted);
    font-size: var(--fs-xs);
    border: 1px solid transparent;
    line-height: 1.6;
  }
  .chip.static {
    cursor: default;
  }
  button.chip:hover {
    color: var(--text);
  }
  .chip.active {
    border-color: var(--chip);
    color: var(--text);
  }
  .swatch {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--chip);
  }
</style>
