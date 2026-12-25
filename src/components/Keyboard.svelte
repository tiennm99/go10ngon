<script>
  import { BOARD, FINGERS, fingerInChord, getKeys } from '../lib/keyboard/layout.js';
  import { MARK_HINTS } from '../lib/keyboard/mark-hints.js';

  /**
   * @typedef {object} Props
   * @property {string[]} [expectedCodes] keys to press next, held modifiers first
   * @property {string[]} [pressedCodes] keys that are down now
   * @property {string | null} [wrongCode] key pressed by mistake; it flashes each time this is set
   * @property {'vni' | 'telex' | null} [method] prints what each mark key does
   * @property {boolean} [showColors] tints the finger zones
   * @property {import('../lib/keyboard/layout.js').Variant} [variant] keys right of the space bar
   */

  /** @type {Props} */
  let {
    expectedCodes = [],
    pressedCodes = [],
    wrongCode = null,
    method = null,
    showColors = true,
    variant = 'standard',
  } = $props();

  /** SVG units per key unit, space between keys, and the case around them. */
  const U = 100;
  const GAP = 8;
  const CASE = 28;
  const BUMPS = new Set(['KeyF', 'KeyJ', 'Numpad5']);

  const viewBox = `${-CASE} ${-CASE} ${BOARD.width * U + CASE * 2} ${BOARD.height * U + CASE * 2}`;

  const caps = $derived(
    getKeys(variant).map((key) => ({
      ...key,
      left: key.x * U + GAP / 2,
      top: key.y * U + GAP / 2,
      right: (key.x + key.w) * U - GAP / 2,
      bottom: (key.y + key.h) * U - GAP / 2,
      middle: (key.x + key.w / 2) * U,
      center: (key.y + key.h / 2) * U,
      width: key.w * U - GAP,
      height: key.h * U - GAP,
      hint: (method && MARK_HINTS[method]?.[key.code]) || '',
      big: key.label.length === 1,
    })),
  );
  const targets = $derived(caps.filter((cap) => expectedCodes.includes(cap.code)));
  const wrongCap = $derived(caps.find((cap) => cap.code === wrongCode));

  const label = $derived.by(() => {
    if (targets.length === 0) return 'Bàn phím full-size';
    const names = expectedCodes.flatMap((code) => {
      const cap = targets.find((target) => target.code === code);
      const finger = fingerInChord(code, expectedCodes);
      if (!cap || !finger) return [];
      return [`${cap.label || 'phím cách'} (${FINGERS[finger].name})`];
    });
    return `Bàn phím full-size, phím cần gõ: ${names.join(' và ')}`;
  });

  /**
   * An expected key takes the colour of the finger that presses it now, which in a shortcut may
   * not be the finger of its zone.
   * @param {string} code key code
   * @param {string} zone finger of the key's zone
   * @returns {string} CSS colour
   */
  function colorOf(code, zone) {
    const finger = expectedCodes.includes(code) ? fingerInChord(code, expectedCodes) : zone;
    return `var(--finger-${finger})`;
  }
</script>

<svg class={['keyboard', { colors: showColors }]} {viewBox} role="img" aria-label={label}>
  <rect
    class="case"
    x={-CASE + 2}
    y={-CASE + 2}
    width={BOARD.width * U + CASE * 2 - 4}
    height={BOARD.height * U + CASE * 2 - 4}
    rx="30"
  />

  {#each caps as cap (cap.code)}
    <g
      class={[
        'key',
        {
          expected: expectedCodes.includes(cap.code),
          pressed: pressedCodes.includes(cap.code),
          wrong: cap.code === wrongCode,
        },
      ]}
      data-code={cap.code}
      data-finger={cap.finger}
      style:--finger={colorOf(cap.code, cap.finger)}
    >
      <rect class="side" x={cap.left} y={cap.top} width={cap.width} height={cap.height} rx="13" />
      <g class="cap">
        <rect class="face" x={cap.left} y={cap.top} width={cap.width} height={cap.height - 7} rx="13" />
        {#if cap.shiftLabel}
          <text class="legend symbol" x={cap.left + 15} y={cap.top + 36}>{cap.shiftLabel}</text>
          <text class="legend symbol" x={cap.left + 15} y={cap.bottom - 19}>{cap.label}</text>
        {:else if cap.code.startsWith('Key')}
          <text class="legend letter" x={cap.left + 15} y={cap.top + 40}>{cap.label}</text>
        {:else}
          <text class={['legend centered', { word: !cap.big }]} x={cap.middle} y={cap.center + (cap.big ? 9 : 5)}>
            {cap.label}
          </text>
        {/if}
        {#if cap.hint}
          <text class={['hint', { long: cap.hint.length > 1 }]} x={cap.right - 11} y={cap.bottom - 19}>{cap.hint}</text>
        {/if}
        {#if BUMPS.has(cap.code)}
          <rect class="bump" x={cap.middle - 13} y={cap.bottom - 16} width="26" height="6" rx="3" />
        {/if}
      </g>
    </g>
  {/each}

  <!-- Drawn last so that neighbouring keys never cover them. -->
  {#each targets as cap (cap.code)}
    <rect
      class="halo"
      x={cap.left - 3}
      y={cap.top - 3}
      width={cap.width + 6}
      height={cap.height + 6}
      rx="16"
    />
  {/each}
  {#if wrongCap}
    <g class="cross" transform="translate({wrongCap.right - 14} {wrongCap.top + 12})">
      <circle r="19" />
      <path d="M-7 -7l14 14m0 -14l-14 14" />
    </g>
  {/if}
</svg>

<style>
  .keyboard {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
  }

  .case {
    fill: var(--board-case);
    stroke: var(--board-edge);
    stroke-width: 3;
  }

  .side {
    fill: var(--key-side);
  }

  .face {
    fill: var(--key-face);
  }

  .colors .face {
    fill: color-mix(in oklab, var(--finger) var(--key-tint), var(--key-face));
  }

  .colors .side {
    fill: color-mix(in oklab, var(--finger) 75%, var(--key-side));
  }

  .legend {
    fill: var(--key-text);
    font-weight: 600;
  }

  .letter {
    font-size: 36px;
  }

  .symbol {
    font-size: 30px;
  }

  .centered {
    font-size: 34px;
    text-anchor: middle;
  }

  .word {
    font-size: 25px;
    font-weight: 500;
  }

  .hint {
    fill: var(--key-text-soft);
    font-size: 28px;
    font-weight: 500;
    text-anchor: end;
  }

  .long {
    font-size: 23px;
  }

  .bump {
    fill: var(--key-text);
  }

  .cap {
    transform-box: fill-box;
    transform-origin: center;
  }

  .pressed .cap {
    transform: translateY(5px);
  }

  .pressed .face {
    stroke: var(--key-outline);
    stroke-width: 4;
  }

  .expected .face,
  .expected .side {
    fill: var(--finger);
  }

  .expected .legend,
  .expected .hint,
  .expected .bump {
    fill: var(--finger-ink);
  }

  .expected .legend {
    font-weight: 700;
  }

  .halo {
    fill: none;
    stroke: var(--key-outline);
    stroke-width: 9;
  }

  .wrong .face,
  .wrong .side {
    fill: var(--key-wrong);
  }

  .wrong .legend,
  .wrong .hint,
  .wrong .bump {
    fill: var(--key-wrong-text);
  }

  .cross circle {
    fill: var(--key-wrong-text);
    stroke: var(--key-wrong);
    stroke-width: 5;
  }

  .cross path {
    fill: none;
    stroke: var(--key-wrong);
    stroke-width: 6;
    stroke-linecap: round;
  }

  @media (prefers-reduced-motion: no-preference) {
    .halo {
      animation: pulse 1.1s ease-in-out infinite;
    }

    .wrong .cap {
      animation: shake 0.28s linear;
    }

    .wrong .face {
      animation: flash 0.28s ease-out;
    }
  }

  @keyframes pulse {
    50% {
      stroke-width: 17;
    }
  }

  @keyframes shake {
    25% {
      transform: translateX(-7px);
    }

    75% {
      transform: translateX(7px);
    }
  }

  /* Only the edge flashes: a pale face would hide the pale label. */
  @keyframes flash {
    from {
      stroke: var(--key-wrong-text);
      stroke-width: 16;
    }

    to {
      stroke: var(--key-wrong-text);
      stroke-width: 0;
    }
  }
</style>
