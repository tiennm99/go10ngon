<script>
  import { FINGERS, getKeys } from '../lib/keyboard/layout.js';
  import Hands from './Hands.svelte';

  /**
   * @typedef {object} Props
   * @property {string[]} codes keys to press now, held modifiers first
   * @property {import('../lib/keyboard/layout.js').Finger[]} fingers the finger of each key
   */

  /** @type {Props} */
  let { codes, fingers } = $props();

  const LABELS = new Map(getKeys().map(({ code, label }) => [code, label || 'Phím cách']));
</script>

<div class="next" data-testid="next-key">
  <ul>
    {#each codes as code, i (code)}
      <li style:--finger="var(--finger-{fingers[i]})">
        <kbd class="keycap">{LABELS.get(code)}</kbd>
        <span>{FINGERS[fingers[i]].name}</span>
      </li>
    {/each}
  </ul>
  <div class="hands"><Hands activeFingers={fingers} /></div>
</div>

<style>
  .next {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
  }

  ul {
    display: flex;
    justify-content: center;
    gap: 0.875rem;
    min-height: 2.5rem;
  }

  li {
    display: flex;
    align-items: center;
    gap: 0.375rem;
    font-size: 0.875rem;
    font-weight: 600;
    white-space: nowrap;
  }

  .keycap {
    border-color: var(--key-outline);
    background: var(--finger);
    color: var(--finger-ink);
  }

  .hands {
    aspect-ratio: 494 / 350;
    height: 100%;
    max-width: 100%;
    margin-inline: auto;
  }
</style>
