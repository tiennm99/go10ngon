import { describe, expect, it } from 'vitest';
import { compose } from './engine.js';
import { isComplete, isOnTrack, keysFor, nextKey, normalizeTone } from './matcher.js';
import { PLAIN_WORDS, SYLLABLES, TONE_MARKS, TRICKY_WORDS } from './syllables.fixture.js';

const METHODS = /** @type {const} */ (['vni', 'telex']);
const TRICKY = TRICKY_WORDS.map(([word]) => word);
const PLAIN = PLAIN_WORDS.map(([word]) => word);
const TONE_KEYS = { vni: ' 12345', telex: ' sfrxj' };
const VNI_SHAPES = { '\u0302': '6', '\u031b': '7', '\u0306': '8' };
const ALPHABET = [...'abcdefghijklmnopqrstuvwxyz0123456789'];

/**
 * Splits a target into letters and the keys of their marks, without using the code under test. A
 * real double o takes a third o in Telex.
 * @param {string} target the word
 * @param {'vni' | 'telex'} method the input method
 * @returns {{ base: string, shape: string, tone: string }[]} one entry per letter
 */
function lettersOf(target, method) {
  return [...target].map((char, i) => {
    if (char === 'đ' || char === 'Đ') {
      return { base: char === 'đ' ? 'd' : 'D', shape: method === 'vni' ? '9' : 'd', tone: '' };
    }
    const [base, ...marks] = char.normalize('NFD');
    const tone = marks.find((mark) => TONE_MARKS.includes(mark));
    const shape = VNI_SHAPES[marks.find((mark) => mark in VNI_SHAPES)] ?? '';
    const telexShape = shape === '6' ? base.toLowerCase() : 'w';
    const isSecondO = method === 'telex' && target[i - 1] === 'o' && base === 'o' && !shape;
    return {
      base: isSecondO ? 'oo' : base,
      shape: shape && method === 'telex' ? telexShape : shape,
      tone: tone ? TONE_KEYS[method][TONE_MARKS.indexOf(tone)] : '',
    };
  });
}

/**
 * @param {string} target the word
 * @param {'vni' | 'telex'} method the input method
 * @returns {string[]} other natural orders: every mark at its letter, the horn of `ươ` typed once,
 *   and all marks at the end with the tone first or last
 */
function otherOrders(target, method) {
  const letters = lettersOf(target, method);
  const inline = letters.map(({ base, shape, tone }) => base + shape + tone).join('');
  const horn = method === 'vni' ? '7' : 'w';
  const once = inline.replace(new RegExp(`(u)${horn}(o${horn})`, 'i'), '$1$2');
  const bases = letters.map(({ base }) => base).join('');
  const shapes = [...new Set(letters.map(({ shape }) => shape))].join('');
  const tone = letters.map((letter) => letter.tone).join('');
  return [inline, once, bases + shapes + tone, bases + tone + shapes];
}

/**
 * Collects every problem instead of asserting per key, which would be slow for so many words.
 * @param {string} target the word
 * @param {'vni' | 'telex'} method the input method
 * @param {string[]} [orders] key sequences to try besides the recommended one
 * @returns {string[]} what went wrong, empty when all is well
 */
function problemsOf(target, method, orders = otherOrders(target, method)) {
  const problems = [];
  const canonical = normalizeTone(target);
  const keys = keysFor(target, method);
  if (keys === null || compose(keys, method) !== canonical) return [`${target}: keysFor gives ${keys}`];
  if (!isComplete(keys, target, method)) problems.push(`${target}: ${keys} is not complete`);
  if (nextKey(keys, target, method) !== null) problems.push(`${target}: a key is left after ${keys}`);

  for (const order of [keys, ...orders]) {
    for (let length = 0; length <= order.length; length += 1) {
      const prefix = order.slice(0, length);
      if (!isOnTrack(prefix, target, method)) problems.push(`${target}: ${prefix} is off track`);
      let raw = prefix;
      for (let key = nextKey(raw, target, method); key; key = nextKey(raw, target, method)) raw += key;
      if (!isComplete(raw, target, method)) problems.push(`${target}: ${prefix} leads to ${raw}`);
    }
    if (!isComplete(order, target, method)) problems.push(`${target}: ${order} does not complete`);
  }
  return problems;
}

/**
 * @param {string} target the word
 * @param {'vni' | 'telex'} method the input method
 * @returns {string[]} every on-track key sequence that lowercase letters and digits can make
 */
function allOnTrack(target, method) {
  const found = [''];
  for (const raw of found) {
    for (const key of ALPHABET) if (isOnTrack(raw + key, target, method)) found.push(raw + key);
  }
  return found;
}

describe('normalizeTone', () => {
  it.each([
    ['hoà', 'hòa'],
    ['thuỷ', 'thủy'],
    ['khoẻ', 'khỏe'],
    ['HOÀ', 'HÒA'],
    ['quý', 'quý'],
    ['hoàn', 'hoàn'],
    ['web', 'web'],
    ['kilômét', 'kilômét'],
    ['', ''],
  ])('turns %s into %s', (word, expected) => {
    expect(normalizeTone(word)).toBe(expected);
    expect(normalizeTone(word.normalize('NFD'))).toBe(expected);
  });
});

describe('keysFor', () => {
  it.each(TRICKY_WORDS)('recommends the documented order for %s', (word, vni, telex) => {
    expect(keysFor(word, 'vni')).toBe(vni);
    expect(keysFor(word, 'telex')).toBe(telex);
  });

  it.each(PLAIN_WORDS)('types the plain word %s in Telex as %s', (word, telex) => {
    expect(keysFor(word, 'telex')).toBe(telex);
    expect(keysFor(word, 'vni')).toBe(word);
  });

  it('returns null for what one word cannot hold', () => {
    for (const method of METHODS) {
      expect(keysFor('càphê', method)).toBeNull();
      expect(keysFor('año', method)).toBeNull();
    }
  });
});

describe.each(METHODS)('every syllable in %s', (method) => {
  it('is reachable from every step of every natural order', () => {
    expect(SYLLABLES.length).toBeGreaterThan(400);
    // Every syllable takes the recommended keys, and an even sample of them the other orders too.
    const isSampled = (i) => i % 7 === 0;
    const problems = SYLLABLES.flatMap((word, i) => problemsOf(word, method, isSampled(i) ? undefined : []));
    expect(problems).toEqual([]);
    expect(TRICKY.flatMap((word) => problemsOf(word, method))).toEqual([]);
    expect(PLAIN.flatMap((word) => problemsOf(word, method, []))).toEqual([]);
  }, 60000);

  it('needs one key per letter, shape and tone', () => {
    const long = SYLLABLES.filter((word) => {
      const letters = lettersOf(word, method);
      const marks = letters.map(({ shape, tone }) => shape + tone).join('').length;
      const sharedHorn = /ư[ơớờởỡợ]/.test(word) ? 1 : 0;
      const literalO = method === 'telex' && /o[oóòỏõọ]/.test(word) ? 1 : 0;
      return keysFor(word, method).length !== letters.length + marks - sharedHorn + literalO;
    });
    expect(long).toEqual([]);
  });

  it('completes from any on-track state', () => {
    for (const target of TRICKY.map((word) => word.toLowerCase())) {
      const states = allOnTrack(target, method);
      expect(states.length).toBeGreaterThan(1);
      for (const state of states) {
        let raw = state;
        for (let key = nextKey(raw, target, method); key; key = nextKey(raw, target, method)) raw += key;
        expect(isComplete(raw, target, method), `${target} from ${state}`).toBe(true);
      }
    }
  }, 60000);

  it('rejects wrong letters, marks and tones at once', () => {
    const wrong = [];
    for (const target of [...TRICKY.map((word) => word.toLowerCase()), ...SYLLABLES.filter((_, i) => i % 23 === 0)]) {
      const letters = lettersOf(target, method);
      const useful = new Set(letters.flatMap(({ base, shape, tone }) => [base, shape, tone]));
      const keys = keysFor(target, method);
      for (let length = 0; length <= keys.length; length += 1) {
        for (const key of ALPHABET) {
          if (!useful.has(key) && isOnTrack(keys.slice(0, length) + key, target, method)) {
            wrong.push(`${target}: ${keys.slice(0, length)}+${key}`);
          }
        }
      }
      for (const key of ALPHABET) if (isOnTrack(keys + key, target, method)) wrong.push(`${target}: ${keys}+${key}`);
    }
    expect(wrong).toEqual([]);
  });

  it('answers in well under 5 ms per key', () => {
    const words = SYLLABLES.slice(0, 1000);
    let calls = 0;
    const start = performance.now();
    for (const word of words) {
      const keys = keysFor(word, method);
      for (let length = 1; length <= keys.length; length += 1) {
        isOnTrack(keys.slice(0, length), word, method);
        nextKey(keys.slice(0, length), word, method);
        calls += 1;
      }
    }
    expect((performance.now() - start) / calls).toBeLessThan(1);
  });
});

describe('isOnTrack', () => {
  it.each([
    ['vni', 'đường', 'duong6'],
    ['vni', 'đường', 'duong1'],
    ['vni', 'đường', 'dg'],
    ['vni', 'mà', 'ma1'],
    ['vni', 'ma', 'ma1'],
    ['vni', 'mà', 'ma20'],
    ['vni', 'mà', 'ma12'],
    ['telex', 'mà', 'mafz'],
    ['vni', 'ăn', 'a6'],
    ['vni', 'Đà', 'd'],
    ['vni', 'thuở', 'thu7'],
    ['telex', 'mà', 'mas'],
    ['telex', 'ăn', 'aa'],
    ['telex', 'soạn', 'soo'],
    ['telex', 'đường', 'duoo'],
    ['telex', 'an', 'aw'],
  ])('in %s rejects a mistake in %s: %s', (method, target, raw) => {
    expect(isOnTrack(raw, target, method)).toBe(false);
    expect(nextKey(raw, target, method)).toBeNull();
  });

  it.each([
    ['vni', 'đường', 'du7o72'],
    ['vni', 'đường', 'duo7'],
    ['telex', 'xoong', 'xoo'],
    ['telex', 'bass', 'bas'],
    ['telex', 'như', 'nhw'],
    ['telex', 'giữ', 'giwx'],
    ['telex', 'giữa', 'giwa'],
    ['telex', 'giường', 'giwowng'],
    ['telex', 'web', 'w'],
    ['telex', 'ĐƯỜNG', 'DdUOw'],
    ['telex', 'tân', 'tana'],
  ])('in %s accepts a step towards %s: %s', (method, target, raw) => {
    expect(isOnTrack(raw, target, method)).toBe(true);
  });

  it('keeps case', () => {
    expect(nextKey('', 'Đà', 'telex')).toBe('D');
    expect(nextKey('D', 'Đà', 'telex')).toBe('d');
    expect(nextKey('D', 'ĐÀ', 'telex')).toBe('D');
    expect(isOnTrack('DA', 'Đà', 'vni')).toBe(false);
  });

  it('treats an empty target as complete', () => {
    expect(isComplete('', '', 'vni')).toBe(true);
    expect(nextKey('', '', 'vni')).toBeNull();
    expect(isOnTrack('a', '', 'vni')).toBe(false);
  });
});
