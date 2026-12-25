<script>
  import { app, updateSettings } from '../lib/storage/app.svelte.js';
  import Segmented from './Segmented.svelte';

  /**
   * @typedef {object} Props
   * @property {() => void} [onclose] called after the menu closes
   */

  /** @type {Props} */
  let { onclose } = $props();

  const id = $props.id();
  const THEMES = [
    { value: 'system', label: 'Theo máy' },
    { value: 'light', label: 'Sáng' },
    { value: 'dark', label: 'Tối' },
  ];
  const VARIANTS = [
    { value: 'standard', label: 'Win, Menu' },
    { value: 'copilot', label: 'Fn, Copilot' },
  ];
  const COLORS = [
    { value: 'on', label: 'Tô màu' },
    { value: 'off', label: 'Để trơn' },
  ];
</script>

<button class="button compact" popovertarget="{id}-menu">Cài đặt</button>
<div
  id="{id}-menu"
  popover
  role="dialog"
  aria-label="Cài đặt"
  ontoggle={({ newState }) => {
    if (newState === 'closed') onclose?.();
  }}
>
  <Segmented
    legend="Giao diện"
    options={THEMES}
    value={app.settings.theme}
    onchange={(theme) => updateSettings({ theme: /** @type {'system' | 'light' | 'dark'} */ (theme) })}
  />
  <Segmented
    legend="Vùng ngón tay trên bàn phím"
    options={COLORS}
    value={app.settings.showColors ? 'on' : 'off'}
    onchange={(value) => updateSettings({ showColors: value === 'on' })}
  />
  <Segmented
    legend="Phím bên phải Alt phải"
    options={VARIANTS}
    value={app.settings.variant}
    onchange={(variant) => updateSettings({ variant: /** @type {'standard' | 'copilot'} */ (variant) })}
  />
</div>

<style>
  [popover] {
    position: fixed;
    /* Lines up with the button, at the right edge of the page's column. */
    inset: 3.75rem max(1.5rem, (100vw - var(--shell, 80rem)) / 2 + 1.5rem) auto auto;
    margin: 0;
    padding: 1.25rem;
    border: 1px solid var(--control-line);
    border-radius: 6px;
    background: var(--page);
    color: var(--text);
    box-shadow: 0 12px 32px rgb(10 14 30 / 0.22);
  }

  [popover]:popover-open {
    display: grid;
    gap: 1rem;
  }
</style>
