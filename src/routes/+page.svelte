<script lang="ts">
  import Sidebar from "$lib/components/Sidebar.svelte";
  import Toolbar from "$lib/components/Toolbar.svelte";
  import QuickAdd from "$lib/components/QuickAdd.svelte";
  import TaskList from "$lib/components/TaskList.svelte";
  import DetailPanel from "$lib/components/DetailPanel.svelte";
  import MobileTabs from "$lib/components/MobileTabs.svelte";
  import Toast from "$lib/components/Toast.svelte";
  import { store } from "$lib/stores/todos.svelte";
  import type { PageData } from "./$types";

  let { data }: { data: PageData } = $props();
  store.setInitial(data.todos, data.projects, data.tags);

  let drawerOpen = $state(false);
</script>

<div class="app">
  <!-- 좌: 사이드바 (데스크톱 고정 / 모바일 드로어) -->
  <div class="sidebar-col" class:open={drawerOpen}>
    <Sidebar onnavigate={() => (drawerOpen = false)} />
  </div>
  {#if drawerOpen}
    <button class="scrim" aria-label="메뉴 닫기" onclick={() => (drawerOpen = false)}></button>
  {/if}

  <!-- 중: 리스트 -->
  <main class="main">
    <Toolbar onmenu={() => (drawerOpen = true)} />
    <QuickAdd />
    <div class="list-scroll">
      <TaskList />
    </div>
    <MobileTabs />
  </main>

  <!-- 우: 상세 패널 -->
  {#if store.selected}
    <div class="detail-col">
      <DetailPanel />
    </div>
  {/if}
</div>

<Toast />

<style>
  .app {
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr) 340px;
    height: 100vh;
    overflow: hidden;
  }
  /* 상세 패널이 없을 때는 2열 */
  .app:not(:has(.detail-col)) {
    grid-template-columns: 260px minmax(0, 1fr);
  }
  .sidebar-col {
    height: 100%;
    min-height: 0;
  }
  .main {
    display: flex;
    flex-direction: column;
    min-width: 0;
    height: 100%;
  }
  .list-scroll {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
  }
  .detail-col {
    height: 100%;
  }
  .scrim {
    display: none;
  }

  /* 태블릿 이하: 사이드바는 드로어, 상세는 오버레이 */
  @media (max-width: 1024px) {
    .app,
    .app:not(:has(.detail-col)) {
      grid-template-columns: 1fr;
    }
    .sidebar-col {
      position: fixed;
      inset: 0 auto 0 0;
      width: 280px;
      z-index: 40;
      transform: translateX(-100%);
      transition: transform 0.2s ease;
    }
    .sidebar-col.open {
      transform: translateX(0);
      box-shadow: var(--shadow-md);
    }
    .scrim {
      display: block;
      position: fixed;
      inset: 0;
      z-index: 30;
      border: 0;
      background: rgba(0, 0, 0, 0.4);
    }
    .detail-col {
      position: fixed;
      inset: 0;
      z-index: 45;
      background: var(--bg);
    }
  }
</style>
