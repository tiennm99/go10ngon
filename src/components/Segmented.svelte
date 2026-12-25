<script>
  /**
   * @typedef {object} Props
   * @property {string} legend what is chosen
   * @property {{ value: string, label: string }[]} options the choices
   * @property {string} value the current choice
   * @property {(value: string) => void} onchange called with the new choice
   */

  /** @type {Props} */
  let { legend, options, value, onchange } = $props();

  const name = $props.id();
</script>

<fieldset>
  <legend>{legend}</legend>
  <div class="choices">
    {#each options as option (option.value)}
      <label>
        <input
          type="radio"
          {name}
          value={option.value}
          checked={option.value === value}
          onchange={() => onchange(option.value)}
        />
        <span>{option.label}</span>
      </label>
    {/each}
  </div>
</fieldset>

<style>
  legend {
    margin-bottom: 0.375rem;
    color: var(--text-soft);
    font-size: 0.875rem;
    font-weight: 500;
  }

  .choices {
    display: inline-flex;
    border: 1px solid var(--control-line);
    border-radius: 4px;
    background: var(--sheet);
  }

  label {
    position: relative;
  }

  label + label {
    border-left: 1px solid var(--control-line);
  }

  input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
  }

  span {
    display: block;
    padding: 0.4375rem 1rem;
    font-size: 0.9375rem;
    font-weight: 600;
  }

  label:hover span {
    background: var(--ink-wash);
  }

  input:checked + span {
    background: var(--ink);
    color: var(--on-ink);
  }

  input:focus-visible + span {
    outline: 3px solid var(--ink);
    outline-offset: 3px;
  }
</style>
