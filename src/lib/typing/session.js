import { strokeForChar } from '../keyboard/layout.js';
import { compose, parseLetter } from '../vietnamese/engine.js';
import { isComplete, isOnTrack, nextKey } from '../vietnamese/matcher.js';
import { toTypable } from './typable-text.js';

/** @typedef {import('../vietnamese/engine.js').Method} Method */

/**
 * @typedef {object} Chord
 * @property {string[]} codes held modifiers, then the main key
 * @property {string} label the name shown, such as `Ctrl+C`
 * @property {string} [hint] what the chord does
 */

/**
 * @typedef {{ kind: 'raw' | 'text', text: string } | { kind: 'chords', chords: Chord[] }} Exercise
 */

/**
 * @typedef {object} KeyInput
 * @property {string} key `KeyboardEvent.key`
 * @property {string} code `KeyboardEvent.code`
 * @property {boolean} [shiftKey] whether Shift is down
 * @property {boolean} [ctrlKey] whether Ctrl is down
 * @property {boolean} [altKey] whether Alt is down
 * @property {boolean} [metaKey] whether the Windows or Command key is down
 * @property {boolean} [repeat] whether the key is held down
 * @property {number} time in milliseconds
 */

/**
 * @typedef {object} Unit
 * @property {string} target the text to type
 * @property {string} typed composed text so far
 * @property {'pending' | 'current' | 'done'} status where the unit stands
 */

/** @typedef {{ char: string } | { chord: Chord } | null} Expected */

/**
 * @typedef {object} Stats
 * @property {number | null} startedAt time of the first accepted key
 * @property {number} elapsedMs from the first accepted key to the latest key
 * @property {number} keystrokes accepted and wrong keys, without Backspace
 * @property {number} errors wrong keys
 * @property {number} accuracy 0 to 1
 * @property {number} wpm target characters typed / 5 / minutes
 * @property {Record<string, number>} errorsByKey errors by expected character or chord label
 */

/** @typedef {{ units: Unit[], index: number, expected: Expected, finished: boolean, stats: Stats }} SessionState */
/** @typedef {{ result: 'accepted' | 'wrong' | 'ignored', finished: boolean }} KeyResult */

/**
 * @typedef {object} Session
 * @property {(input: KeyInput) => KeyResult} handleKey takes one key event
 * @property {() => SessionState} state gives a snapshot
 */

/** @typedef {{ target: string, isWord?: boolean, chord?: Chord }} UnitSpec */

const LOCK_AND_MODIFIER_KEYS = new Set([
  'Alt', 'AltGraph', 'CapsLock', 'Control', 'Fn', 'FnLock', 'Hyper', 'Meta', 'NumLock', 'OS',
  'ScrollLock', 'Shift', 'Super', 'Symbol', 'SymbolLock',
]);
const MODIFIER_FLAGS = { Control: 'ctrlKey', Shift: 'shiftKey', Alt: 'altKey', Meta: 'metaKey' };

/** Longer letter runs are not words. Splitting them keeps the work per key small. */
const MAX_WORD_LENGTH = 32;

/**
 * Splits a letter run into parts that the input method can produce. Nearly every run is one part;
 * runs of several accented syllables, such as `kilômét`, need more.
 * @param {string} run letters with nothing else between them
 * @param {Method} method the input method
 * @returns {string[]} the parts, in order
 */
function splitRun(run, method) {
  const parts = [];
  for (let rest = run; rest; rest = rest.slice(parts.at(-1).length)) {
    let length = Math.min(rest.length, MAX_WORD_LENGTH);
    while (length > 1 && !isOnTrack('', rest.slice(0, length), method)) length -= 1;
    parts.push(rest.slice(0, length));
  }
  return parts;
}

/**
 * @param {Exercise} exercise what to type
 * @param {Method} method the input method
 * @returns {UnitSpec[]} the units to type
 */
function createUnits(exercise, method) {
  if (exercise.kind === 'chords') return exercise.chords.map((chord) => ({ target: chord.label, chord }));
  const { text } = toTypable(exercise.text);
  if (exercise.kind === 'raw') return [...text].map((target) => ({ target }));
  return (text.match(/\p{L}+|\P{L}/gu) ?? []).flatMap((part) =>
    parseLetter(part[0])
      ? splitRun(part, method).map((target) => ({ target, isWord: true }))
      : [{ target: part }],
  );
}

/**
 * @param {string} code a `KeyboardEvent.code`
 * @returns {string} the code without its side when it is a modifier
 */
const withoutSide = (code) => code.replace(/^(Control|Shift|Alt|Meta)(Left|Right)$/, '$1');

/**
 * @param {KeyInput} input the key event
 * @param {Chord} chord the expected chord
 * @returns {boolean} whether the main key and exactly the chord's modifiers are down
 */
function matchesChord(input, { codes }) {
  const main = withoutSide(codes.at(-1));
  const held = codes.slice(0, -1).map(withoutSide);
  return (
    withoutSide(input.code) === main &&
    Object.entries(MODIFIER_FLAGS).every(
      ([modifier, flag]) => modifier === main || Boolean(input[flag]) === held.includes(modifier),
    )
  );
}

/**
 * Reads the character of a key. Literal drills train a place on the keyboard, so there the numpad
 * and the main keys do not stand in for each other, except that a drill on the main keys takes
 * either Enter. A numpad drill goes by the place alone, because the decimal key gives a comma on
 * some systems.
 * @param {KeyInput} input the key event
 * @param {string} target the character to type
 * @param {{ isRaw: boolean, numpad: boolean }} drill whether the characters are literal, and whether
 *   they are typed on the numpad
 * @returns {string | null} the character, or null when the key is not the right one for it
 */
function readChar({ key, code }, target, { isRaw, numpad }) {
  if (numpad) return strokeForChar(target, { numpad })?.codes.at(-1) === code ? target : null;
  if (key === 'Enter') return '\n';
  return isRaw && code.startsWith('Numpad') ? null : key;
}

/**
 * Follows one exercise key by key.
 * @param {Exercise} exercise what to type
 * @param {Method} method the input method
 * @param {{ numpad?: boolean }} [options] `numpad` makes a literal drill take the numpad keys only
 * @returns {Session} the session
 */
export function createSession(exercise, method, { numpad = false } = {}) {
  const units = createUnits(exercise, method);
  const isChords = exercise.kind === 'chords';
  let index = 0;
  let raw = '';
  let startedAt = null;
  let latestAt = 0;
  let keystrokes = 0;
  let errors = 0;
  /** @type {Map<string, number>} */
  const errorsByKey = new Map();

  const isFinished = () => index >= units.length;
  const isWordComplete = () => units[index].isWord === true && isComplete(raw, units[index].target, method);

  /** @returns {Expected} what to press now */
  function getExpected() {
    if (isFinished()) return null;
    const unit = units[index];
    if (unit.chord) return { chord: unit.chord };
    if (!unit.isWord) return { char: unit.target };
    const key = nextKey(raw, unit.target, method);
    if (key) return { char: key };
    // A complete last word ends the session, so there is a next unit here.
    const next = units[index + 1];
    return { char: next.isWord ? nextKey('', next.target, method) : next.target };
  }

  /**
   * @param {number} at unit to type into
   * @param {string} keys keys already typed in it
   * @param {string} char one character
   * @returns {boolean} whether the character fits, in which case it is entered
   */
  function enter(at, keys, char) {
    const unit = units[at];
    if (!unit) return false;
    if (!unit.isWord) {
      if (char !== unit.target) return false;
      index = at + 1;
      raw = '';
      return true;
    }
    if (!isOnTrack(keys + char, unit.target, method)) return false;
    index = at;
    raw = keys + char;
    if (at === units.length - 1 && isWordComplete()) {
      index += 1;
      raw = '';
    }
    return true;
  }

  /**
   * @param {boolean} isCorrect whether the key was accepted
   * @param {Expected} expected what was asked for before the key
   * @param {number} time when the key was pressed, in milliseconds
   * @returns {KeyResult} the outcome of a counted key
   */
  function count(isCorrect, expected, time) {
    keystrokes += 1;
    if (isCorrect) {
      startedAt ??= time;
    } else {
      errors += 1;
      const name = 'chord' in expected ? expected.chord.label : expected.char;
      errorsByKey.set(name, (errorsByKey.get(name) ?? 0) + 1);
    }
    latestAt = time;
    return { result: isCorrect ? 'accepted' : 'wrong', finished: isFinished() };
  }

  /** @returns {KeyResult} the outcome of a key that does not count */
  const ignore = () => ({ result: 'ignored', finished: isFinished() });

  /**
   * @param {KeyInput} input the key event
   * @returns {KeyResult} what the key did
   */
  function handleKey(input) {
    if (isFinished() || input.repeat) return ignore();
    const expected = getExpected();

    if (isChords) {
      const { chord } = units[index];
      const isCorrect = matchesChord(input, chord);
      // F23 is what the Copilot key sends when the system lets it through.
      if (!isCorrect && (LOCK_AND_MODIFIER_KEYS.has(input.key) || input.code === 'F23')) return ignore();
      if (isCorrect) index += 1;
      return count(isCorrect, expected, input.time);
    }

    if (input.ctrlKey || input.altKey || input.metaKey) return ignore();
    if (input.key === 'Backspace') {
      if (!raw) return ignore();
      raw = raw.slice(0, -1);
      latestAt = input.time;
      return { result: 'accepted', finished: false };
    }
    if (input.key !== 'Enter' && [...input.key].length !== 1) return ignore();
    const char = readChar(input, units[index].target, { isRaw: exercise.kind === 'raw', numpad });
    const isCorrect =
      char !== null && (enter(index, raw, char) || (isWordComplete() && enter(index + 1, '', char)));
    return count(isCorrect, expected, input.time);
  }

  /** @returns {SessionState} a snapshot of the session */
  function state() {
    let typedLength = 0;
    const snapshot = units.map(({ target, isWord, chord }, i) => {
      if (i > index) return { target, typed: '', status: /** @type {const} */ ('pending') };
      if (i === index) {
        const typed = isWord ? compose(raw, method) : '';
        typedLength += Math.min(typed.length, target.length);
        return { target, typed, status: /** @type {const} */ ('current') };
      }
      typedLength += chord ? 1 : target.length;
      return { target, typed: target, status: /** @type {const} */ ('done') };
    });
    const elapsedMs = startedAt === null ? 0 : latestAt - startedAt;
    return {
      units: snapshot,
      index,
      expected: getExpected(),
      finished: isFinished(),
      stats: {
        startedAt,
        elapsedMs,
        keystrokes,
        errors,
        accuracy: keystrokes ? (keystrokes - errors) / keystrokes : 1,
        wpm: elapsedMs > 0 ? typedLength / 5 / (elapsedMs / 60000) : 0,
        errorsByKey: Object.fromEntries(errorsByKey),
      },
    };
  }

  return { handleKey, state };
}

/**
 * Tells whether a key event looks like the output of a system input method.
 * @param {{ key: string, code: string, isComposing?: boolean }} event the key event
 * @returns {boolean} true when the learner should turn the system input method off
 */
export function looksLikeIme({ key, code, isComposing }) {
  if (isComposing || key === 'Process') return true;
  return [...key].length === 1 && (!/^[ -~]$/.test(key) || !code);
}
