<script>
  import { onMount } from 'svelte';
  import Copybook from '../components/Copybook.svelte';
  import Keyboard from '../components/Keyboard.svelte';
  import NextKey from '../components/NextKey.svelte';
  import SettingsMenu from '../components/SettingsMenu.svelte';
  import TouchNotice from '../components/TouchNotice.svelte';
  import { fingerInChord, strokeForChar } from '../lib/keyboard/layout.js';
  import { app } from '../lib/storage/app.svelte.js';
  import { belongsToExercise, isNumLockOff } from '../lib/typing/key-policy.js';
  import { createSession, looksLikeIme } from '../lib/typing/session.js';
  import { summarize } from '../lib/typing/summary.js';

  /** @typedef {import('../lib/typing/session.js').Stats} Stats */

  /**
   * @typedef {object} Props
   * @property {import('../lib/run.js').Run} run what to practise; it does not change while mounted
   * @property {(stats: Stats[], skipped: boolean) => void} onfinish called after the last part
   */

  /** @type {Props} */
  let { run, onfinish } = $props();

  /** Time to see a part completed; keys typed in it do not leak into the next part. */
  const PAUSE_MS = 600;
  const FLASH_MS = 300;
  /** Speed over the first moments jumps wildly, so it is not shown yet. */
  const MIN_SPEED_MS = 2000;

  let part = $state(0);
  let session = createFor(0);
  let snapshot = $state.raw(session.state());
  /** @type {Stats[]} */
  let finishedStats = $state.raw([]);
  let hasSkipped = false;
  let isPausing = $state(false);

  /** @type {string[]} */
  let pressedCodes = $state.raw([]);
  let wrongCode = $state(/** @type {string | null} */ (null));
  let hasIme = $state(false);
  let isCapsLockOn = $state(false);
  let needsNumLock = $state(false);

  /** @type {Copybook} */
  let copybook;
  let pauseTimer = 0;
  let flashTimer = 0;

  const exercise = $derived(run.exercises[part]);
  const isChords = $derived(exercise.kind === 'chords');
  const expected = $derived(snapshot.expected);
  const expectedCodes = $derived.by(() => {
    if (!expected) return [];
    if ('chord' in expected) return expected.chord.codes;
    return strokeForChar(expected.char, { numpad: run.numpad })?.codes ?? [];
  });
  const fingers = $derived(expectedCodes.flatMap((code) => fingerInChord(code, expectedCodes) ?? []));
  const totals = $derived(summarize(isPausing ? finishedStats : [...finishedStats, snapshot.stats]));
  const hint = $derived(
    expected && 'chord' in expected && snapshot.stats.startedAt !== null ? expected.chord.hint : run.intro,
  );

  onMount(() => {
    copybook.focus();
    return () => {
      clearTimeout(pauseTimer);
      clearTimeout(flashTimer);
    };
  });

  /**
   * @param {number} index the part
   * @returns {import('../lib/typing/session.js').Session} a fresh session for it
   */
  function createFor(index) {
    return createSession(run.exercises[index], run.method, { numpad: run.numpad });
  }

  /** @param {number} index the part to start from its beginning */
  function start(index) {
    clearTimeout(pauseTimer);
    isPausing = false;
    part = index;
    session = createFor(index);
    snapshot = session.state();
    wrongCode = null;
    copybook.focus();
  }

  /** Moves to the next part, or ends the run after the last one. */
  function goOn() {
    if (part + 1 < run.exercises.length) start(part + 1);
    else onfinish(finishedStats, hasSkipped);
  }

  /** Types the current part again from its beginning. */
  function restart() {
    if (isPausing) finishedStats = finishedStats.slice(0, -1);
    start(part);
  }

  /** Leaves the current part out. */
  function skip() {
    if (!isPausing) hasSkipped = true;
    goOn();
  }

  /** @param {string} code the key to flash */
  function flash(code) {
    clearTimeout(flashTimer);
    wrongCode = code;
    flashTimer = setTimeout(() => (wrongCode = null), FLASH_MS);
  }

  /**
   * The Copilot key arrives as F23, where the system lets it through.
   * @param {string} code key code
   * @returns {string} the code on the drawn board
   */
  const boardCode = (code) => (code === 'F23' ? 'Copilot' : code);

  /**
   * Fields and open menus keep their keys, and a focused control keeps Space and Enter.
   * @param {KeyboardEvent} event the key event
   * @returns {boolean} whether the key is not meant for the exercise
   */
  function isForControl({ target, key }) {
    if (document.querySelector(':popover-open')) return true;
    if (!(target instanceof Element)) return false;
    if (target.closest('input, textarea, select, [contenteditable]')) return true;
    return (key === 'Enter' || key === ' ') && target.closest('button, a') !== null;
  }

  /** @param {KeyboardEvent} event a key going down */
  function onkeydown(event) {
    if (isForControl(event)) return;
    if (event.key === 'Escape' && !event.isComposing) {
      if (!event.ctrlKey && !event.altKey && !event.metaKey && !event.shiftKey) location.hash = run.exitHref;
      return;
    }
    if (looksLikeIme(event)) {
      event.preventDefault();
      hasIme = true;
      return;
    }

    const code = boardCode(event.code);
    if (code && !pressedCodes.includes(code)) pressedCodes = [...pressedCodes, code];
    isCapsLockOn = event.getModifierState('CapsLock');
    if (run.numpad && isNumLockOff(event)) {
      event.preventDefault();
      needsNumLock = true;
      return;
    }
    if (!belongsToExercise(event, exercise)) return;
    event.preventDefault();
    if (isPausing) return;

    const { key, shiftKey, ctrlKey, altKey, metaKey, repeat, timeStamp } = event;
    const { result, finished } = session.handleKey({
      key,
      code: event.code,
      shiftKey,
      ctrlKey,
      altKey,
      metaKey,
      repeat,
      time: timeStamp,
    });
    if (result === 'ignored') return;
    copybook.focus();
    needsNumLock = false;
    snapshot = session.state();
    if (result === 'wrong') flash(code);
    else wrongCode = null;
    if (finished) {
      finishedStats = [...finishedStats, snapshot.stats];
      isPausing = true;
      pauseTimer = setTimeout(goOn, PAUSE_MS);
    }
  }

  /** @param {KeyboardEvent} event a key coming up */
  function onkeyup(event) {
    // macOS sends no keyup for keys released while Command is down.
    if (event.key === 'Meta') pressedCodes = [];
    else pressedCodes = pressedCodes.filter((code) => code !== boardCode(event.code));
    isCapsLockOn = event.getModifierState('CapsLock');
  }

  /** Keys released while the page has no focus send no keyup. */
  function releaseAll() {
    pressedCodes = [];
  }
</script>

<svelte:window {onkeydown} {onkeyup} onblur={releaseAll} />
<svelte:document onvisibilitychange={releaseAll} />

<main class="practice">
  <header>
    <a class="button compact" href={run.exitHref}>Thoát <kbd class="text-soft">Esc</kbd></a>
    <div class="title">
      <h1>{run.title}</h1>
      <p role="status">Phần {part + 1}/{run.exercises.length}</p>
    </div>
    <dl class="stats">
      <div>
        <dt>Tốc độ</dt>
        <dd data-testid="speed">
          {totals.elapsedMs < MIN_SPEED_MS ? '–' : Math.round(totals.wpm)} <small>từ/phút</small>
        </dd>
      </div>
      <div>
        <dt>Chính xác</dt>
        <dd data-testid="accuracy">{Math.floor(totals.accuracy * 100)}%</dd>
      </div>
      <div class={{ 'has-errors': totals.errors > 0 }}>
        <dt>Lỗi</dt>
        <dd data-testid="errors">{totals.errors}</dd>
      </div>
    </dl>
    <div class="controls">
      <button class="button compact" onclick={restart}>Gõ lại</button>
      <button class="button compact" onclick={skip}>Bỏ qua phần này</button>
      <SettingsMenu onclose={() => copybook.focus()} />
    </div>
  </header>

  <div class="advice">
    {#if hasIme}
      <div class="warning ime" role="alert">
        <p>
          <strong>Bộ gõ tiếng Việt của máy đang bật.</strong> Trang có sẵn bộ gõ VNI và Telex, nên hãy chuyển
          Unikey, EVKey, fcitx hoặc ibus sang tiếng Anh (E), rồi gõ tiếp.
        </p>
        <button
          class="button compact"
          onclick={() => {
            hasIme = false;
            copybook.focus();
          }}>Đã tắt</button
        >
      </div>
    {:else if needsNumLock}
      <p class="warning" role="alert">Num Lock đang tắt. Bấm phím Num ở góc trái cụm phím số, rồi gõ tiếp.</p>
    {:else if isCapsLockOn && !isChords}
      <p class="warning" role="alert">Caps Lock đang bật, chữ gõ ra sẽ bị đảo hoa thường. Bấm Caps Lock để tắt.</p>
    {:else}
      <p>{hint}</p>
    {/if}
    <TouchNotice />
  </div>

  <div class="desk">
    <Copybook bind:this={copybook} units={snapshot.units} {isChords} />
    <NextKey codes={expectedCodes} {fingers} />
  </div>

  <div class="board">
    <div>
      <Keyboard
        {expectedCodes}
        {pressedCodes}
        {wrongCode}
        method={exercise.kind === 'text' ? run.method : null}
        showColors={app.settings.showColors}
        variant={app.settings.variant}
      />
    </div>
  </div>
</main>

<style>
  .practice {
    display: grid;
    grid-template-rows: auto auto auto minmax(12rem, 1fr);
    gap: 0.625rem;
    --shell: 118rem;
    max-width: var(--shell);
    height: 100dvh;
    margin-inline: auto;
    padding: 0.625rem 1.5rem 0.875rem;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem 1.5rem;
  }

  .title {
    display: flex;
    flex: 1;
    align-items: baseline;
    gap: 0.75rem;
  }

  h1 {
    font-size: 1.125rem;
  }

  .title p {
    color: var(--text-soft);
    font-size: 0.875rem;
    white-space: nowrap;
  }

  .stats {
    display: flex;
    gap: 1.5rem;
    font-variant-numeric: tabular-nums;
  }

  .stats div {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
  }

  dt {
    color: var(--text-soft);
    font-size: 0.875rem;
  }

  dd {
    min-width: 1.5ch;
    font-size: 1.125rem;
    font-weight: 700;
  }

  dd small {
    font-size: 0.8125rem;
    font-weight: 500;
  }

  .has-errors dd {
    color: var(--error);
  }

  .controls {
    display: flex;
    gap: 0.5rem;
  }

  .advice {
    display: grid;
    align-items: center;
    min-height: 3.25rem;
    color: var(--text-soft);
    font-size: 0.9375rem;
    line-height: 1.5;
  }

  .advice p {
    max-width: 78rem;
  }

  .advice .warning {
    max-width: none;
    padding: 0.5rem 1rem;
    border-left: 4px solid var(--warn-line);
    background: var(--warn-face);
    color: var(--warn-text);
    font-weight: 500;
  }

  .ime {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .ime button {
    flex-shrink: 0;
    color: var(--text);
  }

  .desk {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 18.5rem;
    grid-template-rows: minmax(0, 1fr);
    gap: 1.25rem;
    height: 204px;
  }

  .board {
    container-type: size;
  }

  .board > div {
    /* As wide as the height allows; the board is 2306 by 706 units. */
    width: min(100cqw, 100cqh * 2306 / 706);
    margin-inline: auto;
  }

  @media (min-height: 56rem) {
    .desk {
      height: 268px;
    }
  }

  @media (max-width: 60rem) {
    .practice {
      height: auto;
      min-height: 100dvh;
      padding-inline: 1rem;
    }

    .desk {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: 204px 210px;
      height: auto;
    }
  }
</style>
