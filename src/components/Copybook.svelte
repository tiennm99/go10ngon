<script>
  /**
   * The text to type, with the learner's own ink on the line under it.
   * @typedef {object} Props
   * @property {import('../lib/typing/session.js').Unit[]} units the parts of the exercise
   * @property {boolean} isChords whether the parts are keys and shortcuts
   */

  /** @type {Props} */
  let { units, isChords } = $props();

  const LINE = 64;

  /** @type {HTMLElement} */
  let sheet;

  // Keeps the current line second from the top, so that the learner sees what comes next.
  $effect(() => {
    const current = /** @type {HTMLElement | null} */ (units.length && sheet.querySelector('.current'));
    if (!current) return;
    const line = Math.floor(current.offsetTop / LINE);
    sheet.scrollTo({ top: Math.max(0, line - 1) * LINE });
  });

  /** Takes the focus away from controls, so that Space and Enter reach the exercise. */
  export function focus() {
    sheet.focus({ preventScroll: true });
  }
</script>

<div class="sheet" bind:this={sheet} tabindex="-1" role="group" aria-label="Chữ mẫu cần gõ">
  {#if isChords}
    <ol class="lines copy-paper chords">
      {#each units as unit, i (i)}
        <li class="chord {unit.status}">
          {#each unit.target.split('+') as name, k (k)}{#if k > 0}<span class="plus">+</span>{/if}<kbd class="keycap"
              >{name}</kbd
            >{/each}
        </li>
      {/each}
    </ol>
  {:else}
    <!-- prettier-ignore -->
    <p class="lines copy-paper text">{#each units as unit, i (i)}<span class="unit {unit.status}">{unit.target === '\n' ? '↵\n' : unit.target}{#if unit.typed.trim()}<span class="ink" aria-hidden="true">{unit.typed}</span>{/if}</span>{/each}</p>
  {/if}
</div>

<style>
  .sheet {
    position: relative;
    height: 100%;
    overflow: hidden;
    border: 1px solid var(--rule-strong);
    border-left: 4px solid var(--margin-line);
    border-radius: 2px;
    background: var(--sheet);
  }

  .lines {
    min-height: 100%;
    padding: 0 1.5rem 16px;
  }

  .text {
    font-family: var(--font-mono);
    font-size: 24px;
    /* No ligatures: every key must stay visible. */
    font-variant-ligatures: none;
    line-height: 64px;
    white-space: break-spaces;
    overflow-wrap: anywhere;
  }

  .unit {
    position: relative;
  }

  .done {
    color: var(--text-soft);
  }

  .text .current {
    background: var(--ink-wash);
    box-shadow: 0 2px 0 var(--ink);
    color: var(--text);
    font-weight: 700;
  }

  .ink {
    position: absolute;
    top: 100%;
    left: 0;
    color: var(--ink);
    font-weight: 500;
    line-height: 32px;
    white-space: pre;
  }

  .current .ink {
    border-right: 2px solid var(--ink);
  }

  .chords {
    display: flex;
    flex-wrap: wrap;
    align-content: flex-start;
    column-gap: 1.75rem;
  }

  .chord {
    display: flex;
    align-items: center;
    height: 64px;
    font-size: 17px;
  }

  .plus {
    padding: 0 0.25rem;
    color: var(--text-soft);
  }

  .chord.done .keycap {
    border-style: dashed;
    color: var(--text-soft);
  }

  .chord.current .keycap {
    border-color: var(--ink);
    background: var(--ink);
    color: var(--on-ink);
  }

  @media (prefers-reduced-motion: no-preference) {
    .sheet {
      scroll-behavior: smooth;
    }
  }
</style>
