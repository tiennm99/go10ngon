<script>
  import MethodSwitch from '../components/MethodSwitch.svelte';
  import TouchNotice from '../components/TouchNotice.svelte';
  import { PASSAGES } from '../lib/lessons/index.js';
  import { links } from '../lib/router.js';
  import { app, saveCustomText } from '../lib/storage/app.svelte.js';
  import { prepareCustomText } from '../lib/typing/typable-text.js';

  let text = $state(app.customText);
  let isEmptyShown = $state(false);

  const prepared = $derived(prepareCustomText(text));

  /** @param {SubmitEvent} event the form submission */
  function start(event) {
    event.preventDefault();
    isEmptyShown = prepared.parts.length === 0;
    if (isEmptyShown) return;
    saveCustomText(text);
    location.hash = links.custom;
  }
</script>

<main class="mx-auto w-full max-w-7xl px-6">
  <TouchNotice />
  <div class="mt-8 flex flex-wrap items-end justify-between gap-6">
    <div>
      <h1 class="text-3xl" tabindex="-1">Luyện tự do</h1>
      <p class="mt-2 text-soft">Chọn một đoạn có sẵn, hoặc dán văn bản bạn muốn gõ.</p>
    </div>
    <MethodSwitch />
  </div>

  <div class="columns">
    <section aria-labelledby="own-text">
      <h2 id="own-text" class="text-xl">Văn bản của bạn</h2>
      <form class="mt-3" onsubmit={start} novalidate>
        <label class="text-sm font-medium text-soft" for="custom-text">Dán hoặc soạn văn bản tiếng Việt</label>
        <textarea
          id="custom-text"
          class="mt-1.5"
          rows="9"
          maxlength="20000"
          spellcheck="false"
          bind:value={text}
          aria-describedby="custom-report"
        ></textarea>
        <div id="custom-report" class="report" aria-live="polite">
          {#if prepared.dropped.length > 0}
            <p class="dropped">
              Không phím nào gõ được các ký tự sau, nên chúng sẽ được bỏ ra:
              <span class="font-bold">{prepared.dropped.slice(0, 20).join(' ')}</span>
              {#if prepared.dropped.length > 20}và {prepared.dropped.length - 20} ký tự khác{/if}
            </p>
          {/if}
          {#if prepared.parts.length > 1}
            <p>Văn bản dài sẽ được chia thành {prepared.parts.length} phần.</p>
          {/if}
          {#if isEmptyShown && prepared.parts.length === 0}
            <p class="font-medium text-error">Chưa có chữ nào để gõ. Hãy dán một đoạn văn bản vào ô trên.</p>
          {/if}
        </div>
        <button class="button primary">Gõ văn bản này</button>
      </form>
    </section>

    <section aria-labelledby="passages">
      <h2 id="passages" class="text-xl">Đoạn có sẵn</h2>
      <ul class="mt-3">
        {#each PASSAGES as passage (passage.id)}
          <li>
            <a href={links.passage(passage.id)}>
              <span class="flex flex-wrap items-baseline justify-between gap-x-4">
                <span class="font-semibold">{passage.title}</span>
                <span class="text-sm text-soft">{passage.source} · {passage.text.length} ký tự</span>
              </span>
              <span class="opening">{passage.text.split('\n')[0]}</span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  </div>
</main>

<style>
  .columns {
    display: grid;
    grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
    gap: 2.5rem 4rem;
    margin-top: 2rem;
  }

  textarea {
    display: block;
    width: 100%;
    padding: 0.75rem 1rem;
    border: 1px solid var(--control-line);
    border-radius: 4px;
    background: var(--sheet);
    line-height: 1.75;
    resize: vertical;
  }

  .report {
    display: grid;
    gap: 0.5rem;
    margin-block: 0.75rem;
    color: var(--text-soft);
    font-size: 0.9375rem;
  }

  .dropped {
    padding: 0.5rem 0.875rem;
    border-left: 4px solid var(--warn-line);
    background: var(--warn-face);
    color: var(--warn-text);
  }

  li {
    border-top: 1px solid var(--line);
  }

  li a {
    display: block;
    padding: 0.75rem 0.5rem;
  }

  li a:hover {
    background: var(--ink-wash);
  }

  .opening {
    display: block;
    overflow: hidden;
    color: var(--text-soft);
    font-size: 0.9375rem;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  @media (max-width: 60rem) {
    .columns {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
