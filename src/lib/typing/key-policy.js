/**
 * Decides which key events belong to an exercise. Everything else stays with the browser.
 */

/** @typedef {import('./session.js').Exercise} Exercise */

/**
 * @typedef {object} KeyEventFields
 * @property {string} key `KeyboardEvent.key`
 * @property {string} code `KeyboardEvent.code`
 * @property {boolean} [ctrlKey] whether Ctrl is down
 * @property {boolean} [altKey] whether Alt is down
 * @property {boolean} [metaKey] whether the Windows or Command key is down
 * @property {boolean} [shiftKey] whether Shift is down
 */

/** Reload and the address bar keep working even while shortcuts are practised. */
const BROWSER_ONLY = new Set(['KeyR', 'KeyL']);

/**
 * @param {KeyEventFields} event the key event
 * @param {Exercise} exercise the current exercise
 * @returns {boolean} true when the exercise takes the key, so the browser must not act on it
 */
export function belongsToExercise({ key, code, ctrlKey, altKey, metaKey, shiftKey }, exercise) {
  if (altKey || metaKey) return false;
  const isCharacter = [...key].length === 1;
  if (!ctrlKey && (isCharacter || key === 'Enter' || key === 'Backspace')) return true;
  if (exercise.kind !== 'chords') return false;

  const isMainKey = exercise.chords.some(({ codes }) => codes.at(-1) === code);
  if (!ctrlKey) return isMainKey;
  // A slip such as Ctrl+D for Ctrl+C would otherwise open a browser dialog.
  return !shiftKey && (isMainKey || (code.startsWith('Key') && !BROWSER_ONLY.has(code)));
}

/**
 * @param {KeyEventFields} event the key event
 * @returns {boolean} whether a numpad key moves the cursor because Num Lock is off
 */
export function isNumLockOff({ key, code, shiftKey }) {
  return /^Numpad(\d|Decimal)$/.test(code) && key.length > 1 && !shiftKey;
}
