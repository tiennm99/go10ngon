<script>
  import { HAND } from '../lib/keyboard/hand-shapes.js';
  import { FINGERS } from '../lib/keyboard/layout.js';

  /**
   * @typedef {object} Props
   * @property {import('../lib/keyboard/layout.js').Finger[]} [activeFingers] fingers to light;
   *   `thumb` lights the right thumb
   */

  /** @type {Props} */
  let { activeFingers = [] } = $props();

  const uid = $props.id();

  const WIDTH = 494;
  const HEIGHT = 350;
  const KEY = 46;
  const HOME_ROW = [...'ASDFGHJKL;'];

  const HANDS = /** @type {const} */ (['left', 'right']).map((side) => ({
    side,
    fingers: Object.entries(HAND.fingers).map(([name, shape]) => ({
      ...shape,
      id: name === 'thumb' ? 'thumb' : `${side}-${name}`,
      gradient: `${uid}-${side}-${name}`,
      // Only one thumb is taught, so the left one never lights.
      lights: !(side === 'left' && name === 'thumb'),
    })),
  }));

  const hands = $derived(
    HANDS.map(({ side, fingers }) => ({
      side,
      fingers: fingers.map((finger) => ({ ...finger, active: finger.lights && activeFingers.includes(finger.id) })),
    })),
  );

  const label = $derived.by(() => {
    const names = activeFingers.map((finger) => FINGERS[finger]?.name).filter(Boolean);
    const pose = 'Hai bàn tay đặt trên hàng phím cơ sở';
    return names.length ? `${pose}, dùng ${names.join(' và ')}` : pose;
  });
</script>

<svg class="hands" viewBox="0 0 {WIDTH} {HEIGHT}" role="img" aria-label={label}>
  <defs>
    <linearGradient id="{uid}-wrist" x1="0" y1="290" x2="0" y2={HEIGHT} gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#fff" />
      <stop offset="1" stop-color="#000" />
    </linearGradient>
    <mask id="{uid}-fade" maskUnits="userSpaceOnUse" x="0" y="0" width={WIDTH} height={HEIGHT}>
      <rect width={WIDTH} height={HEIGHT} fill="url(#{uid}-wrist)" />
    </mask>
    {#each HANDS as { fingers } (fingers)}
      {#each fingers as { gradient, id, base, solid } (gradient)}
        <linearGradient
          id={gradient}
          x1={base.x}
          y1={base.y}
          x2={solid.x}
          y2={solid.y}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style:stop-color="var(--finger-{id})" stop-opacity="0" />
          <stop offset="1" style:stop-color="var(--finger-{id})" />
        </linearGradient>
        <linearGradient
          id="{gradient}-line"
          x1={base.x}
          y1={base.y}
          x2={solid.x}
          y2={solid.y}
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" style:stop-color="var(--key-outline)" stop-opacity="0" />
          <stop offset="1" style:stop-color="var(--key-outline)" />
        </linearGradient>
      {/each}
    {/each}
  </defs>

  <g class="keys">
    {#each HOME_ROW as letter, i (letter)}
      <rect x={17 + i * KEY + 2} y="11" width={KEY - 4} height={KEY - 4} rx="7" />
      <text x={17 + i * KEY + KEY / 2} y="25">{letter}</text>
    {/each}
    <rect x="109" y="103" width="284" height={KEY - 4} rx="7" />
  </g>

  {#each hands as { side, fingers } (side)}
    <g transform={side === 'right' ? `translate(${WIDTH} 0) scale(-1 1)` : undefined}>
      <g mask="url(#{uid}-fade)">
        <!-- Outlines first and fills on top, so the parts merge into one silhouette. -->
        <g class="line">
          <path d={HAND.palm} />
          {#each fingers as { id, outline } (id)}<path d={outline} />{/each}
        </g>
        <g class="skin">
          <path d={HAND.palm} />
          {#each fingers as { id, outline } (id)}<path d={outline} />{/each}
        </g>
        <g class="crease">
          {#each HAND.tendons as tendon (tendon)}<path d={tendon} />{/each}
        </g>
      </g>

      {#each fingers as { id, outline, folds, nail, gradient, lights, active } (id)}
        <g class={['finger', { active }]} data-finger={lights ? id : undefined} data-active={active || undefined}>
          {#if active}
            <path class="glow" d={outline} stroke="url(#{gradient}-line)" />
            <path d={outline} fill="url(#{gradient})" />
          {/if}
          <g class="fold">
            {#each folds as d (d)}<path {d} />{/each}
          </g>
          <ellipse
            class="nail"
            cx={nail.x}
            cy={nail.y}
            rx={nail.rx}
            ry={nail.ry}
            transform="rotate({nail.angle} {nail.x} {nail.y})"
            style:fill={active ? 'var(--hand-nail-active)' : `var(--finger-${id})`}
          />
        </g>
      {/each}
    </g>
  {/each}
</svg>

<style>
  .hands {
    display: block;
    width: 100%;
    height: auto;
    user-select: none;
  }

  .keys rect {
    fill: var(--key-face);
    stroke: var(--key-side);
    stroke-width: 1.5;
  }

  .keys text {
    fill: var(--key-text-soft);
    font-size: 12px;
    font-weight: 600;
    text-anchor: middle;
  }

  .line path {
    fill: none;
    stroke: var(--hand-line);
    stroke-width: 4;
    stroke-linejoin: round;
  }

  .skin path {
    fill: var(--hand-skin);
  }

  .crease path {
    fill: none;
    stroke: var(--hand-shade);
    stroke-width: 3;
    stroke-linecap: round;
  }

  .fold path {
    fill: none;
    stroke: var(--hand-line);
    stroke-width: 1.4;
    stroke-linecap: round;
    opacity: 0.6;
  }

  .nail {
    stroke: var(--hand-line);
    stroke-width: 1.2;
  }

  .active .fold path,
  .active .nail {
    stroke: var(--finger-ink);
    opacity: 1;
  }

  .active .nail {
    stroke-width: 2;
  }

  .glow {
    fill: none;
    stroke-width: 8;
    stroke-linejoin: round;
  }

  @media (prefers-reduced-motion: no-preference) {
    .glow {
      animation: pulse 1.1s ease-in-out infinite;
    }
  }

  @keyframes pulse {
    50% {
      stroke-width: 13;
    }
  }
</style>
