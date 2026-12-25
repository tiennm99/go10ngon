import { describe, expect, it } from 'vitest';
import { fingerForCode, fingerInChord, strokeForChar } from '../keyboard/layout.js';
import { compose } from '../vietnamese/engine.js';
import { isComplete, keysFor } from '../vietnamese/matcher.js';
import { getGroups, PASSAGES } from './index.js';
import { isVietnameseSyllable } from './syllable.test-helper.js';

const METHODS = /** @type {const} */ (['vni', 'telex']);

const GROUP_ORDER = [
  ...['home-row', 'top-row', 'bottom-row', 'capitals', 'marks', 'numbers-punctuation'],
  ...['words', 'sentences', 'passages', 'special-keys', 'numpad'],
];

const VIETNAMESE = 'àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ';
const ASCII = /^[\n\x20-\x7e]*$/;
const TEXT_CHARACTERS = new RegExp(`^[\\n\\x20-\\x7e${VIETNAMESE}${VIETNAMESE.toUpperCase()}]*$`);

/** @type {Record<string, { name: string, vni: string }>} */
const MARKS = {
  '\u0301': { name: 'acute', vni: '1' },
  '\u0300': { name: 'grave', vni: '2' },
  '\u0309': { name: 'hook', vni: '3' },
  '\u0303': { name: 'tilde', vni: '4' },
  '\u0323': { name: 'dot', vni: '5' },
  '\u0302': { name: 'circumflex', vni: '6' },
  '\u031b': { name: 'horn', vni: '7' },
  '\u0306': { name: 'breve', vni: '8' },
  đ: { name: 'stroke', vni: '9' },
};
const TELEX_KEYS = {
  ...{ acute: 's', grave: 'f', hook: 'r', tilde: 'x', dot: 'j' },
  ...{ circumflex: '', horn: 'w', breve: 'w', stroke: 'd' },
};

/**
 * Everything the learner must know to type a text, worked out without the site's own typing engine.
 * @param {string} text The text.
 * @param {'vni' | 'telex'} method The input method.
 * @returns {Set<string>} Keys and mark names.
 */
function required(text, method) {
  const needs = new Set();
  for (const char of text) {
    const lower = char.toLowerCase();
    if (lower !== char) needs.add('Shift');
    for (const part of lower.normalize('NFD')) {
      const mark = MARKS[part];
      if (mark) {
        needs.add(mark.name);
        const key = method === 'vni' ? mark.vni : TELEX_KEYS[mark.name];
        if (key) needs.add(key);
      }
      if (part === 'đ') needs.add('d');
      else if (!mark) needs.add(part);
    }
  }
  return needs;
}

const wordsOf = (text) => text.match(/\p{L}+/gu) ?? [];

describe.each(METHODS)('%s curriculum', (method) => {
  const groups = getGroups(method);
  const lessons = groups.flatMap((group) => group.lessons);
  const exercises = lessons.flatMap((lesson) => lesson.exercises.map((exercise) => ({ id: lesson.id, ...exercise })));
  const texts = exercises.filter((exercise) => exercise.kind === 'text');
  const raws = exercises.filter((exercise) => exercise.kind === 'raw');

  it('has every group in learning order, none of them empty', () => {
    expect(groups.map((group) => group.id)).toEqual(GROUP_ORDER);
    for (const group of groups) expect(group.lessons.length, group.id).toBeGreaterThan(0);
  });

  it('uses unique kebab-case ids', () => {
    const ids = [...groups, ...lessons].map((item) => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('gives every lesson a title, an intro and two to five exercises', () => {
    for (const lesson of lessons) {
      expect(lesson.title.trim(), lesson.id).not.toBe('');
      expect(lesson.intro.trim(), lesson.id).toMatch(/\.$/);
      expect(lesson.exercises.length, lesson.id).toBeGreaterThanOrEqual(2);
      expect(lesson.exercises.length, lesson.id).toBeLessThanOrEqual(5);
    }
  });

  it('keeps every exercise short', () => {
    for (const { id, text } of [...raws, ...texts]) {
      expect(text.length, `${id}: ${text}`).toBeGreaterThanOrEqual(40);
      expect(text.length, `${id}: ${text}`).toBeLessThanOrEqual(300);
      expect(text, id).not.toMatch(/ {2}|^ | $| \n|\n /);
    }
  });

  it('is NFC throughout', () => {
    const all = JSON.stringify(groups);
    expect(all).toBe(all.normalize('NFC'));
  });

  it('uses only characters the learner can type', () => {
    for (const { id, text } of raws) expect(text, id).toMatch(ASCII);
    for (const { id, text } of texts) expect(text, id).toMatch(TEXT_CHARACTERS);
    for (const { id, title, intro } of lessons) expect(title + intro, id).toMatch(TEXT_CHARACTERS);
  });

  it('never puts a digit right after a letter in a text', () => {
    for (const { id, text } of texts) expect(text, id).not.toMatch(/\p{L}\d/u);
  });

  it('spells every word as a Vietnamese syllable with the old tone placement', () => {
    const wrong = texts.flatMap(({ id, text }) =>
      wordsOf(text).filter((word) => !isVietnameseSyllable(word)).map((word) => `${id}: ${word}`),
    );
    expect(wrong).toEqual([]);
  });

  it('has a key sequence for every word', () => {
    const words = new Set(texts.flatMap(({ text }) => wordsOf(text)));
    const wrong = [...words].filter((word) => !isComplete(keysFor(word, method), word, method));
    expect(wrong).toEqual([]);
  });

  it('drills and explains marks with the keys that light up', () => {
    const marks = groups.find((group) => group.id === 'marks');
    const wrong = [];
    for (const { id, intro, exercises: drills } of marks.lessons) {
      for (const [, keys, word] of intro.matchAll(/([a-z]{2,}\d*) thành (\p{L}+)/giu)) {
        if (keysFor(word, method) !== keys) wrong.push(`${id}: ${keys} for ${word}`);
      }
      for (const keys of drills.flatMap(({ kind, text }) => (kind === 'raw' ? text.split(' ') : []))) {
        const word = compose(keys, method);
        // The lesson on the clearing key types tones in order to remove them.
        if (/[0z]/.test(keys) || !isVietnameseSyllable(word)) continue;
        if (keysFor(word, method) !== keys) wrong.push(`${id}: ${keys} for ${word}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('drills both separators of numbers', () => {
    const { exercises: drills } = lessons.find(({ id }) => id === `${method}-numbers-in-text`);
    expect(drills.some(({ text }) => /\d\.\d{3}/.test(text))).toBe(true);
    expect(drills.some(({ text }) => /\d,\d/.test(text))).toBe(true);
  });

  it('introduces every key and mark before a drill needs it', () => {
    let known = new Set();
    const missing = [];
    for (const lesson of lessons) {
      // The numpad is a separate set of keys, so nothing learned on the main keys counts there.
      if (lesson.numpad && !known.has('numpad')) known = new Set(['numpad']);
      for (const item of [...lesson.newKeys, ...lesson.newMarks]) {
        expect(known.has(item), `${lesson.id} introduces ${JSON.stringify(item)} again`).toBe(false);
        known.add(item);
      }
      for (const exercise of lesson.exercises) {
        if (exercise.kind === 'chords') continue;
        for (const need of required(exercise.text, method)) {
          if (!known.has(need)) missing.push(`${lesson.id}: ${JSON.stringify(need)} in ${exercise.text}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('drills everything a lesson introduces', () => {
    for (const lesson of lessons) {
      const used = new Set(lesson.exercises.flatMap(({ text = '' }) => [...required(text, method), ...text]));
      for (const item of [...lesson.newKeys, ...lesson.newMarks]) {
        expect(used.has(item), `${lesson.id} never uses ${JSON.stringify(item)}`).toBe(true);
      }
    }
  });

  it('covers every character key of the main keyboard', () => {
    const introduced = new Set(lessons.filter((lesson) => !lesson.numpad).flatMap((lesson) => lesson.newKeys));
    for (let code = 0x20; code < 0x7f; code += 1) {
      const char = String.fromCharCode(code);
      if (!/[A-Z]/.test(char)) expect(introduced.has(char), char).toBe(true);
    }
  });

  it('keeps numpad drills on the numpad', () => {
    const numpad = lessons.filter((lesson) => lesson.numpad);
    expect(numpad).toEqual(groups.at(-1).lessons);
    for (const { id, exercises: drills } of numpad) {
      for (const { text } of drills) {
        for (const char of text) {
          expect(strokeForChar(char, { numpad: true })?.codes[0], `${id}: ${char}`).toMatch(/^Numpad/);
        }
      }
    }
  });
});

describe('shortcut drills', () => {
  const chords = getGroups('vni')
    .flatMap((group) => group.lessons)
    .flatMap((lesson) => lesson.exercises)
    .flatMap((exercise) => (exercise.kind === 'chords' ? exercise.chords : []));

  it('cover exactly the keys a page can receive', () => {
    expect(new Set(chords.map((chord) => chord.label))).toEqual(
      new Set([
        ...['Enter', 'Backspace', 'Tab', 'Shift+Enter', 'Ctrl+Backspace'],
        ...['Ctrl+A', 'Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z'],
      ]),
    );
  });

  it('name the finger the keyboard lights up', () => {
    const names = {
      'left-pinky': 'út trái',
      'left-ring': 'áp út trái',
      'left-middle': 'giữa trái',
      'left-index': 'trỏ trái',
      'right-pinky': 'út phải',
    };
    for (const { codes, hint, label } of chords) {
      for (const code of codes) expect(fingerForCode(code), code).not.toBeNull();
      const finger = fingerInChord(codes.at(-1), codes);
      expect(hint.toLowerCase(), label).toContain(`ngón ${names[finger]}`);
    }
  });
});

describe('passages', () => {
  it('have unique ids, a title and a named source', () => {
    expect(new Set(PASSAGES.map((passage) => passage.id)).size).toBe(PASSAGES.length);
    for (const { id, title, source } of PASSAGES) {
      expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(title && source, id).toBeTruthy();
    }
  });

  it('are typeable, correctly spelled NFC text', () => {
    for (const { id, text } of PASSAGES) {
      expect(text, id).toBe(text.normalize('NFC'));
      expect(text, id).toMatch(TEXT_CHARACTERS);
      expect(text, id).not.toMatch(/\p{L}\d/u);
      expect(wordsOf(text).filter((word) => !isVietnameseSyllable(word)), id).toEqual([]);
    }
  });
});

describe('isVietnameseSyllable', () => {
  it.each(['hòa', 'thủy', 'quý', 'khuỷu', 'nghiêng', 'gì', 'giếng', 'Đường', 'thuở', 'ngoèo', 'quốc'])('accepts %s', (word) => {
    expect(isVietnameseSyllable(word)).toBe(true);
  });

  it.each(['hoà', 'thuỷ', 'khoẻ', 'tiêng1', 'đuờng', 'mat', 'nướng2', 'xyz', 'thưong'])('rejects %s', (word) => {
    expect(isVietnameseSyllable(word)).toBe(false);
  });
});
