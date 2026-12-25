<script>
  import Keyboard from '../components/Keyboard.svelte';
  import MethodSwitch from '../components/MethodSwitch.svelte';
  import TouchNotice from '../components/TouchNotice.svelte';
  import { getGroups } from '../lib/lessons/index.js';
  import { links } from '../lib/router.js';
  import { app } from '../lib/storage/app.svelte.js';
  import { lessonToContinue } from '../lib/storage/progress.js';

  const method = $derived(app.settings.method);
  const lessons = $derived(getGroups(method).flatMap((group) => group.lessons));
  const progress = $derived(app.progress[method]);
  const doneCount = $derived(countDone(lessons));
  const nextLesson = $derived(lessonToContinue(lessons, progress));
  const groups = $derived(
    getGroups(method).map((group) => ({
      ...group,
      lessons: group.lessons.map(({ id, title }) => ({
        id,
        title,
        number: lessons.findIndex((lesson) => lesson.id === id) + 1,
        best: bestOf(id),
      })),
    })),
  );

  /**
   * @param {string} id the lesson
   * @returns {import('../lib/storage/progress.js').LessonProgress | null} its best run
   */
  const bestOf = (id) => (Object.hasOwn(progress.lessons, id) ? progress.lessons[id] : null);

  /**
   * @param {{ id: string }[]} list lessons
   * @returns {number} how many are done
   */
  function countDone(list) {
    return list.filter(({ id }) => bestOf(id)).length;
  }
</script>

<main class="mx-auto w-full max-w-7xl px-6">
  <TouchNotice />
  <section class="hero">
    <div>
      <h1 tabindex="-1">Gõ tiếng Việt bằng mười ngón, không nhìn bàn phím.</h1>
      <p class="mt-3 max-w-prose text-soft">
        Từ hàng phím cơ sở đến cả đoạn văn, theo VNI hoặc Telex. Trang có sẵn bộ gõ VNI và Telex, nên hãy tắt
        Unikey hay bộ gõ của máy trước khi tập.
      </p>
    </div>
    <div class="start">
      <MethodSwitch />
      <div>
        <a class="button primary" href={links.lesson(nextLesson.id)} data-testid="continue">
          {doneCount === 0 && !progress.last ? 'Bắt đầu' : 'Tiếp tục'}: {nextLesson.title}
        </a>
        <p class="mt-2 text-sm text-soft">Đã xong {doneCount}/{lessons.length} bài với {method === 'vni' ? 'VNI' : 'Telex'}</p>
      </div>
    </div>
  </section>

  <div class="mt-8">
    <Keyboard {method} showColors={app.settings.showColors} variant={app.settings.variant} />
    <p class="mt-3 text-sm text-soft">
      {#if app.settings.showColors}Mỗi màu là vùng của một ngón tay.{/if}
      Chữ nhỏ ở góc phím là dấu mà phím đó tạo ra. Xem <a class="link" href={links.guide}>cách đặt tay và bỏ dấu</a>.
    </p>
  </div>

  <h2 class="mt-14 text-2xl">Bài học</h2>
  {#each groups as group (group.id)}
    <section class="group" aria-labelledby={group.id}>
      <div>
        <h3 id={group.id} class="text-lg">{group.title}</h3>
        <p class="mt-1 text-sm text-soft">{group.description}</p>
        <p class="mt-1 text-sm font-medium tabular-nums">{countDone(group.lessons)}/{group.lessons.length} bài</p>
      </div>
      <ul>
        {#each group.lessons as { id, title, number, best } (id)}
          <li>
            <a href={links.lesson(id)} class={{ next: id === nextLesson.id }} data-lesson={id}>
              <span class={['mark', best && 'done']}>{best ? '✓' : number}</span>
              <span class="name">{title}</span>
              <span class="best">
                {#if best}{Math.round(best.wpm)} từ/phút · {Math.floor(best.accuracy * 100)}%{/if}
              </span>
            </a>
          </li>
        {/each}
      </ul>
    </section>
  {/each}
</main>

<style>
  .hero {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: end;
    gap: 1.5rem 4rem;
    padding-top: 2rem;
  }

  .hero h1 {
    max-width: 28ch;
    font-size: clamp(1.75rem, 1.2rem + 1.9vw, 2.5rem);
    letter-spacing: -0.015em;
  }

  .start {
    display: flex;
    flex-direction: column;
    gap: 1.25rem;
    align-items: flex-start;
    max-width: 24rem;
  }

  .group {
    display: grid;
    grid-template-columns: 17rem minmax(0, 1fr);
    gap: 0.75rem 3rem;
    margin-top: 1.25rem;
    padding-top: 1.25rem;
    border-top: 1px solid var(--line);
  }

  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    column-gap: 2rem;
    align-content: start;
  }

  li a {
    display: flex;
    align-items: baseline;
    gap: 0.625rem;
    min-height: 2.75rem;
    padding: 0.5rem 0.5rem;
    border-radius: 3px;
  }

  li a:hover {
    background: var(--ink-wash);
  }

  .name {
    flex: 1;
    font-weight: 500;
  }

  .next .name {
    color: var(--ink);
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 0.3em;
  }

  .mark {
    width: 1.5rem;
    border-radius: 3px;
    color: var(--text-soft);
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
    text-align: center;
  }

  .mark.done {
    background: var(--ink);
    color: var(--on-ink);
  }

  .best {
    color: var(--text-soft);
    font-size: 0.875rem;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  @media (max-width: 60rem) {
    .hero,
    .group,
    ul {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
