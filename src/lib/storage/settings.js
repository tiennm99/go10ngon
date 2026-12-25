import { isRecord } from './storage.js';

/**
 * @typedef {object} Settings
 * @property {'vni' | 'telex'} method the input method
 * @property {'system' | 'light' | 'dark'} theme the colour theme
 * @property {boolean} showColors whether the finger zones are tinted
 * @property {'standard' | 'copilot'} variant the keys right of the space bar
 */

/** Allowed values; the first one is the default. */
const CHOICES = {
  method: ['vni', 'telex'],
  theme: ['system', 'light', 'dark'],
  showColors: [true, false],
  variant: ['standard', 'copilot'],
};

/**
 * @param {unknown} value what was stored
 * @returns {Settings} valid settings, with defaults in place of anything unknown
 */
export function parseSettings(value) {
  const stored = isRecord(value) ? value : {};
  return /** @type {Settings} */ (
    Object.fromEntries(
      Object.entries(CHOICES).map(([name, choices]) => [
        name,
        choices.includes(/** @type {never} */ (stored[name])) ? stored[name] : choices[0],
      ]),
    )
  );
}
