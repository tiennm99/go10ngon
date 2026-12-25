<script>
  import { links } from '../lib/router.js';
  import SettingsMenu from './SettingsMenu.svelte';

  /** @type {{ view: string }} */
  let { view } = $props();

  const NAV = [
    { href: links.home, label: 'Bài học', view: 'home' },
    { href: links.free, label: 'Luyện tự do', view: 'free' },
    { href: links.guide, label: 'Hướng dẫn', view: 'guide' },
  ];
</script>

<header class="mx-auto flex w-full max-w-7xl flex-wrap items-center gap-x-8 gap-y-2 px-6 py-3">
  <a class="flex items-center gap-2.5 text-lg font-bold" href={links.home}>
    <img src="{import.meta.env.BASE_URL}favicon.svg" alt="" width="30" height="30" />
    Gõ 10 ngón
  </a>
  <nav class="flex flex-wrap gap-x-6" aria-label="Trang">
    {#each NAV as item (item.view)}
      <a class="py-2 font-medium" href={item.href} aria-current={item.view === view ? 'page' : undefined}>
        {item.label}
      </a>
    {/each}
  </nav>
  <div class="ml-auto"><SettingsMenu /></div>
</header>

<style>
  nav a {
    border-bottom: 3px solid transparent;
    color: var(--text-soft);
  }

  nav a:hover,
  nav a[aria-current] {
    color: var(--text);
  }

  nav a[aria-current] {
    border-color: var(--ink);
  }
</style>
