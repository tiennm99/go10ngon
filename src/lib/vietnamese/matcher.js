import { EMPTY_WORD, isSyllable, parseWord, renderWord, TONE_KEYS, typeKey, typeWord } from './engine.js';

/** @typedef {import('./engine.js').Method} Method */
/** @typedef {import('./engine.js').WordState} WordState */

/**
 * @typedef {object} Solver
 * @property {string} canonical the target with canonical tone placement
 * @property {WordState | null} word the parsed target, or null when it cannot be typed as one word
 * @property {boolean} isUpper whether the target is an all-caps word
 * @property {Method} method the input method
 * @property {Map<string, string | null>} memo best next key by state: '' when complete, null when
 *   the target is out of reach
 */

/** Telex keys of the shape marks, by letter and mark. */
const TELEX_SHAPE_KEYS = { a6: 'a', e6: 'e', o6: 'o', o7: 'w', u7: 'w', a8: 'w', d9: 'd' };

const MAX_SOLVERS = 500;
/** @type {Map<string, Solver>} */
const solvers = new Map();

/**
 * Gives `hoà` and `hòa` the same spelling. For comparisons only.
 * @param {string} word a word in any tone placement
 * @returns {string} the word in NFC with the old tone placement
 */
export function normalizeTone(word) {
  return isSyllable(word) ? renderWord(parseWord(word)) : word.normalize('NFC');
}

/**
 * @param {string} target the text to type
 * @param {Method} method the input method
 * @returns {Solver} a solver, reused between keystrokes of the same word
 */
function getSolver(target, method) {
  const id = `${method}:${target}`;
  let solver = solvers.get(id);
  if (!solver) {
    const word = parseWord(target);
    const isUpper = word !== null && word.letters.length > 1 && word.letters.every((letter) => letter.upper);
    solver = { canonical: normalizeTone(target), word, isUpper, method, memo: new Map() };
    if (solvers.size >= MAX_SOLVERS) solvers.clear();
    solvers.set(id, solver);
  }
  return solver;
}

/**
 * Lists the keys that can bring a state closer to the target, the recommended one first. VNI takes
 * all letters, then 9, then 6/7/8, then the tone. Telex marks a letter at once, except that the
 * `w` of `ươ` waits for the o.
 * @param {WordState} state the word so far
 * @param {Solver} solver the solver of the target
 * @returns {string[]} candidate keys
 */
function candidateKeys({ letters }, { word, isUpper, method }) {
  const typed = letters.length;
  const pending = new Set();
  const waiting = new Set();
  letters.forEach(({ mark }, i) => {
    const goal = word.letters[i];
    if (!goal.mark || goal.mark === mark) return;
    if (method === 'vni') {
      waiting.add(goal.mark);
      return;
    }
    const isBeforeO = goal.base === 'u' && i === typed - 1 && word.letters[typed]?.mark === '7';
    (isBeforeO ? waiting : pending).add(TELEX_SHAPE_KEYS[goal.base + goal.mark]);
  });
  // A lone Telex w shows ư, and a plain w needs the key again.
  if (letters.at(-1)?.viaW && word.letters[typed - 1].base === 'w') pending.add('w');

  const marksAfter = [...waiting].sort((a, b) => b === '9' ? 1 : a === '9' ? -1 : 0);
  if (word.tone) marksAfter.push(TONE_KEYS[method][word.tone]);
  const asMark = (key) => (isUpper ? key.toUpperCase() : key);

  const next = word.letters[typed];
  const nextLetter = next ? [next.upper ? next.base.toUpperCase() : next.base] : [];
  return [...[...pending].map(asMark), ...nextLetter, ...marksAfter.map(asMark)];
}

/**
 * @param {import('./engine.js').Step} step what a key did
 * @returns {boolean} whether it replaced or cleared a mark typed earlier
 */
const isCorrection = ({ kind }) => kind === 'switch' || kind === 'clear';

/**
 * Finds the next key on a path to the target that never replaces or clears a mark, so that a wrong
 * mark counts as wrong even though a real input method could still overwrite it.
 * @param {WordState} state the word so far
 * @param {Solver} solver the solver of the target
 * @returns {string | null} the key, '' when the word is complete, or null when it is out of reach
 */
function solve(state, solver) {
  const { word, canonical, method, memo } = solver;
  const text = renderWord(state);
  if (text === canonical) return '';
  if (!word) return null;

  const { letters, tone } = state;
  const isPrefix = letters.every(({ base, upper, viaW }, i) => {
    const goal = word.letters[i];
    if (goal?.upper !== upper) return false;
    return goal.base === base || (viaW === true && goal.base === 'w' && i === letters.length - 1);
  });
  if (!isPrefix) return null;

  const id = `${letters.map(({ base, mark, viaW }) => base + mark + (viaW ? '~' : '')).join('')}/${tone}`;
  const known = memo.get(id);
  if (known !== undefined) return known;
  let best = null;
  for (const key of candidateKeys(state, solver)) {
    const step = typeKey(state, key, method);
    if (!isCorrection(step) && solve(step.state, solver) !== null) {
      best = key;
      break;
    }
  }
  memo.set(id, best);
  return best;
}

/**
 * @param {string} raw the keys typed so far
 * @param {string} target the text to type
 * @param {Method} method the input method
 * @returns {string | null} like `solve`, and null when the keys already corrected a mark
 */
function solveRaw(raw, target, method) {
  let state = EMPTY_WORD;
  for (const key of raw) {
    const step = typeKey(state, key, method);
    if (isCorrection(step)) return null;
    state = step.state;
  }
  return solve(state, getSolver(target, method));
}

/**
 * @param {string} raw the keys typed so far
 * @param {string} target the text to type
 * @param {Method} method the input method
 * @returns {boolean} whether the raw keys spell the target, with either tone placement
 */
export function isComplete(raw, target, method) {
  return renderWord(typeWord(raw, method)) === getSolver(target, method).canonical;
}

/**
 * Tells whether more keys, without backspace and without replacing a mark already typed, can still
 * give the target.
 * @param {string} raw the keys typed so far
 * @param {string} target the text to type
 * @param {Method} method the input method
 * @returns {boolean} false as soon as a letter, mark or tone is wrong
 */
export function isOnTrack(raw, target, method) {
  return solveRaw(raw, target, method) !== null;
}

/**
 * @param {string} raw the keys typed so far
 * @param {string} target the text to type
 * @param {Method} method the input method
 * @returns {string | null} the recommended next key, or null when the word is complete or off track
 */
export function nextKey(raw, target, method) {
  return solveRaw(raw, target, method) || null;
}

/**
 * @param {string} target the text to type
 * @param {Method} method the input method
 * @returns {string | null} the recommended keys for the whole word, or null when no sequence of keys
 *   gives it, such as two accented syllables written together
 */
export function keysFor(target, method) {
  const solver = getSolver(target, method);
  let raw = '';
  let state = EMPTY_WORD;
  for (let key = solve(state, solver); key !== ''; key = solve(state, solver)) {
    if (key === null) return null;
    raw += key;
    state = typeKey(state, key, method).state;
  }
  return raw;
}
