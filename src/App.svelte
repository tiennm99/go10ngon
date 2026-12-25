<script>
  import { tick, untrack } from 'svelte';
  import { MediaQuery } from 'svelte/reactivity';
  import SiteFooter from './components/SiteFooter.svelte';
  import SiteHeader from './components/SiteHeader.svelte';
  import { links, parseRoute } from './lib/router.js';
  import { customRun, lessonRun, passageRun } from './lib/run.js';
  import { app, openLesson, saveRun, syncFromStorage } from './lib/storage/app.svelte.js';
  import { summarize, weakestKeys } from './lib/typing/summary.js';
  import Free from './views/Free.svelte';
  import Guide from './views/Guide.svelte';
  import Home from './views/Home.svelte';
  import Practice from './views/Practice.svelte';
  import Results from './views/Results.svelte';

  const TITLES = { home: null, result: 'Kết quả', free: 'Luyện tự do', guide: 'Hướng dẫn' };

  const systemDark = new MediaQuery('(prefers-color-scheme: dark)');
  let hash = $state(location.hash);

  const route = $derived(parseRoute(hash));
  // Follows the route only: another tab may change the method while an exercise is under way.
  const run = $derived.by(() => {
    const { view, id } = route;
    return untrack(() => {
      const { method } = app.settings;
      if (view === 'lesson') return lessonRun(id, method);
      if (view === 'passage') return passageRun(id, method);
      if (view === 'custom') return customRun(app.customText, method);
      return null;
    });
  });
  const title = $derived(run?.title ?? TITLES[route.view] ?? (route.view === 'home' ? null : 'Không tìm thấy trang'));

  $effect.pre(() => {
    const { theme } = app.settings;
    document.documentElement.dataset.theme = theme === 'system' ? (systemDark.current ? 'dark' : 'light') : theme;
  });

  /** Shows the new view from its top and tells screen readers where they are. */
  async function onhashchange() {
    hash = location.hash;
    await tick();
    if (route.view === 'guide' && route.section) return;
    window.scrollTo(0, 0);
    /** @type {HTMLElement | null} */ (document.querySelector('h1[tabindex]'))?.focus({ preventScroll: true });
  }

  $effect(() => {
    if (!run?.lessonId) return;
    const { method, lessonId } = run;
    untrack(() => openLesson(method, lessonId));
  });

  /**
   * @param {import('./lib/run.js').Run} finished what was practised
   * @param {import('./lib/typing/session.js').Stats[]} stats one entry per typed part
   * @param {boolean} skipped whether a part was left out
   */
  function finish(finished, stats, skipped) {
    if (stats.length === 0) {
      location.hash = finished.exitHref;
      return;
    }
    const summary = summarize(stats);
    /** @type {import('./lib/storage/app.svelte.js').Result['outcome']} */
    let outcome = 'free';
    if (finished.lessonId && skipped) outcome = 'skipped';
    else if (finished.lessonId) outcome = saveRun(finished.method, finished.lessonId, summary) ? 'best' : 'recorded';
    app.result = {
      title: finished.title,
      summary,
      weakKeys: weakestKeys(stats, finished.exercises, { numpad: finished.numpad }),
      retryHref: finished.href,
      next: finished.next,
      outcome,
    };
    location.hash = links.result;
  }
</script>

<svelte:window {onhashchange} onstorage={syncFromStorage} />
<svelte:head>
  <title>{title ? `${title} · Gõ 10 ngón` : 'Gõ 10 ngón: luyện gõ tiếng Việt với VNI và Telex'}</title>
</svelte:head>

{#if run}
  {#key run.href}
    <Practice {run} onfinish={(stats, skipped) => finish(run, stats, skipped)} />
  {/key}
{:else}
  <div class="flex min-h-dvh flex-col">
    <SiteHeader view={route.view} />
    {#if route.view === 'home'}
      <Home />
    {:else if route.view === 'result'}
      <Results />
    {:else if route.view === 'free'}
      <Free />
    {:else if route.view === 'guide'}
      <Guide section={route.section} />
    {:else}
      <main class="mx-auto w-full max-w-7xl px-6">
        {#if route.view === 'custom'}
          <h1 class="mt-10 text-3xl" tabindex="-1">Chưa có văn bản để gõ</h1>
          <p class="mt-2 text-soft">Hãy dán văn bản của bạn ở trang luyện tự do trước.</p>
          <a class="button primary mt-6" href={links.free}>Dán văn bản</a>
        {:else}
          <h1 class="mt-10 text-3xl" tabindex="-1">Không tìm thấy trang</h1>
          <p class="mt-2 text-soft">Bài hoặc trang này không tồn tại. Có thể đường dẫn đã bị gõ thiếu.</p>
          <a class="button primary mt-6" href={links.home}>Về danh sách bài</a>
        {/if}
      </main>
    {/if}
    <div class="mt-auto"><SiteFooter /></div>
  </div>
{/if}
