import { fingerInChord, strokeForChar } from '../keyboard/layout.js';

/** @typedef {import('./session.js').Stats} Stats */
/** @typedef {import('./session.js').Exercise} Exercise */

/**
 * @typedef {object} Summary
 * @property {number} wpm speed over all exercises
 * @property {number} accuracy 0 to 1
 * @property {number} errors wrong keys
 * @property {number} keystrokes accepted and wrong keys
 * @property {number} elapsedMs typing time, without the pauses between exercises
 */

/**
 * @typedef {object} WeakKey
 * @property {string} name the character or shortcut
 * @property {string[]} codes the keys that type it, held modifiers first
 * @property {import('../keyboard/layout.js').Finger[]} fingers the finger of each key
 * @property {number} errors how often it went wrong
 */

/**
 * Adds up the exercises of a lesson.
 * @param {Stats[]} stats one entry per finished exercise
 * @returns {Summary} the totals
 */
export function summarize(stats) {
  const sum = (/** @type {(entry: Stats) => number} */ pick) => stats.reduce((total, entry) => total + pick(entry), 0);
  const keystrokes = sum((entry) => entry.keystrokes);
  const errors = sum((entry) => entry.errors);
  const elapsedMs = sum((entry) => entry.elapsedMs);
  return {
    // Weighting by time gives total characters over total minutes.
    wpm: elapsedMs > 0 ? sum((entry) => entry.wpm * entry.elapsedMs) / elapsedMs : 0,
    accuracy: keystrokes ? (keystrokes - errors) / keystrokes : 1,
    errors,
    keystrokes,
    elapsedMs,
  };
}

/**
 * Lists the keys that went wrong most often.
 * @param {Stats[]} stats one entry per finished exercise
 * @param {Exercise[]} exercises the exercises, to look up shortcuts
 * @param {{ numpad?: boolean, limit?: number }} [options] whether digits are typed on the numpad, and
 *   how many keys to list
 * @returns {WeakKey[]} the weakest key first
 */
export function weakestKeys(stats, exercises, { numpad = false, limit = 5 } = {}) {
  /** @type {Map<string, number>} */
  const totals = new Map();
  for (const { errorsByKey } of stats) {
    for (const [name, errors] of Object.entries(errorsByKey)) totals.set(name, (totals.get(name) ?? 0) + errors);
  }
  const chords = exercises.flatMap((exercise) => (exercise.kind === 'chords' ? exercise.chords : []));
  return [...totals]
    .sort(([, a], [, b]) => b - a)
    .slice(0, limit)
    .map(([name, errors]) => {
      const codes =
        chords.find((chord) => chord.label === name)?.codes ?? strokeForChar(name, { numpad })?.codes ?? [];
      return { name, codes, fingers: codes.map((code) => fingerInChord(code, codes)), errors };
    });
}
