<script>
  import { MediaQuery } from 'svelte/reactivity';

  // A tablet with a keyboard case reports a touch screen too, so this only informs.
  const touchOnly = new MediaQuery('(hover: none) and (pointer: coarse)');
</script>

{#if touchOnly.current}
  <p class="notice">
    Trang này luyện gõ trên bàn phím thật. Hãy mở bằng máy tính, hoặc nối bàn phím rời với thiết bị này.
  </p>
{/if}

<style>
  .notice {
    padding: 0.625rem 1rem;
    border-left: 4px solid var(--warn-line);
    background: var(--warn-face);
    color: var(--warn-text);
    font-weight: 500;
  }
</style>
