import { describe, expect, it } from 'vitest';
import {
  BOARD,
  FINGERS,
  KEYS,
  fingerForCode,
  fingerInChord,
  getKeys,
  strokeForChar,
} from './layout.js';

/** @type {import('./layout.js').Variant[]} */
const VARIANTS = ['standard', 'copilot'];

/**
 * @param {string} code key code
 * @param {import('./layout.js').Variant} [variant] board to search
 * @returns {import('./layout.js').Key | undefined} the key
 */
const find = (code, variant) => getKeys(variant).find((key) => key.code === code);

describe.each(VARIANTS)('%s board', (variant) => {
  const keys = getKeys(variant);

  it('has 104 keys with unique codes', () => {
    expect(keys).toHaveLength(104);
    expect(new Set(keys.map((key) => key.code)).size).toBe(104);
  });

  it('keeps every key inside the board and reaches its edges', () => {
    for (const { code, x, y, w, h } of keys) {
      expect(x, code).toBeGreaterThanOrEqual(0);
      expect(y, code).toBeGreaterThanOrEqual(0);
      expect(x + w, code).toBeLessThanOrEqual(BOARD.width);
      expect(y + h, code).toBeLessThanOrEqual(BOARD.height);
    }
    expect(Math.max(...keys.map((key) => key.x + key.w))).toBe(BOARD.width);
    expect(Math.max(...keys.map((key) => key.y + key.h))).toBe(BOARD.height);
  });

  it('has no overlapping keys', () => {
    const overlaps = keys.flatMap((a, i) =>
      keys
        .slice(i + 1)
        .filter((b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h)
        .map((b) => `${a.code}/${b.code}`),
    );
    expect(overlaps).toEqual([]);
  });

  it('gives every key a known finger', () => {
    for (const { code, finger } of keys) {
      expect(FINGERS, code).toHaveProperty(finger);
      expect(fingerForCode(code)).toBe(finger);
    }
  });

  it('fills each row of the main block to 15 units', () => {
    for (const y of [1.5, 2.5, 3.5, 4.5, 5.5]) {
      const row = keys.filter((key) => key.y === y && key.x < 15);
      expect(row.reduce((sum, key) => sum + key.w, 0)).toBe(15);
    }
  });
});

describe('board shape', () => {
  it('returns KEYS for the standard variant and by default', () => {
    expect(getKeys('standard')).toBe(KEYS);
    expect(getKeys()).toBe(KEYS);
  });

  it('orders the keys right of the space bar by variant', () => {
    const rightSide = (/** @type {import('./layout.js').Variant} */ variant) =>
      getKeys(variant)
        .filter((key) => key.y === 5.5 && key.x >= 10 && key.x < 15)
        .map((key) => key.code);
    expect(rightSide('standard')).toEqual(['AltRight', 'MetaRight', 'ContextMenu', 'ControlRight']);
    expect(rightSide('copilot')).toEqual(['AltRight', 'Fn', 'Copilot', 'ControlRight']);
  });

  it('has the tall and wide keys of a full-size numpad', () => {
    expect(find('NumpadAdd')).toMatchObject({ w: 1, h: 2 });
    expect(find('NumpadEnter')).toMatchObject({ w: 1, h: 2 });
    expect(find('Numpad0')).toMatchObject({ w: 2, h: 1 });
  });

  it('leaves a gap between the clusters', () => {
    const right = (/** @type {string} */ code) => find(code).x + find(code).w;
    expect(find('Insert').x - right('Backspace')).toBe(0.25);
    expect(find('NumLock').x - right('PageUp')).toBe(0.25);
    expect(find('F1').x - right('Escape')).toBe(1);
    expect(find('F5').x - right('F4')).toBe(0.5);
    expect(find('F9').x - right('F8')).toBe(0.5);
  });
});

describe('fingers', () => {
  /** @type {[string, string[]][]} */
  const table = [
    ['left-pinky', ['Digit1', 'KeyQ', 'KeyA', 'KeyZ', 'ShiftLeft', 'ControlLeft', 'Tab', 'MetaLeft']],
    ['left-ring', ['Digit2', 'KeyW', 'KeyS', 'KeyX']],
    ['left-middle', ['Digit3', 'KeyE', 'KeyD', 'KeyC']],
    ['left-index', ['Digit4', 'Digit5', 'KeyR', 'KeyT', 'KeyF', 'KeyG', 'KeyV', 'KeyB']],
    ['thumb', ['Space', 'Numpad0']],
    ['right-index', ['Digit6', 'Digit7', 'KeyY', 'KeyU', 'KeyH', 'KeyJ', 'KeyN', 'KeyM']],
    ['right-index', ['Numpad1', 'Numpad4', 'Numpad7']],
    ['right-middle', ['Digit8', 'KeyI', 'KeyK', 'Comma', 'Numpad2', 'Numpad5', 'Numpad8']],
    ['right-ring', ['Digit9', 'KeyO', 'KeyL', 'Period']],
    ['right-ring', ['Numpad3', 'Numpad6', 'Numpad9', 'NumpadDecimal']],
    ['right-pinky', ['Digit0', 'KeyP', 'Semicolon', 'Slash', 'Enter', 'Backspace', 'ShiftRight']],
    ['right-pinky', ['NumpadEnter', 'NumpadAdd', 'MetaRight', 'ContextMenu', 'Fn', 'Copilot']],
  ];

  it.each(table)('%s presses %j', (finger, codes) => {
    for (const code of codes) expect(fingerForCode(code), code).toBe(finger);
  });

  it('returns null for a key that is not on the board', () => {
    expect(fingerForCode('IntlBackslash')).toBeNull();
    expect(fingerInChord('IntlBackslash', ['ControlLeft', 'IntlBackslash'])).toBeNull();
  });

  it('names nine fingers', () => {
    expect(Object.keys(FINGERS)).toHaveLength(9);
    for (const { name, hand } of Object.values(FINGERS)) {
      expect(name).toMatch(/^ngón /);
      expect(name).toBe(name.normalize('NFC'));
      expect(['left', 'right']).toContain(hand);
    }
  });
});

describe('strokeForChar', () => {
  const printable = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i));

  it.each(printable)('types %j with the key that carries it', (char) => {
    const codes = strokeForChar(char)?.codes ?? [];
    const key = find(codes.at(-1) ?? '');
    expect(codes.length === 2 ? key?.shiftChar : key?.char).toBe(char);
  });

  it('holds Shift with the opposite hand', () => {
    for (const char of printable) {
      const { codes } = strokeForChar(char);
      if (codes.length === 1) continue;
      const [shift, main] = codes.map((code) => FINGERS[fingerForCode(code)].hand);
      expect(shift, char).not.toBe(main);
    }
    expect(strokeForChar('A')).toEqual({ codes: ['ShiftRight', 'KeyA'] });
    expect(strokeForChar('P')).toEqual({ codes: ['ShiftLeft', 'KeyP'] });
    expect(strokeForChar('%')).toEqual({ codes: ['ShiftRight', 'Digit5'] });
    expect(strokeForChar('^')).toEqual({ codes: ['ShiftLeft', 'Digit6'] });
  });

  it('uses the numpad only when asked', () => {
    expect(strokeForChar('7')).toEqual({ codes: ['Digit7'] });
    expect(strokeForChar('+')).toEqual({ codes: ['ShiftLeft', 'Equal'] });
    expect(strokeForChar('7', { numpad: true })).toEqual({ codes: ['Numpad7'] });
    expect(strokeForChar('+', { numpad: true })).toEqual({ codes: ['NumpadAdd'] });
    expect(strokeForChar('\n', { numpad: true })).toEqual({ codes: ['NumpadEnter'] });
    expect(strokeForChar('a', { numpad: true })).toEqual({ codes: ['KeyA'] });
  });

  it('types a line break with Enter', () => {
    expect(strokeForChar('\n')).toEqual({ codes: ['Enter'] });
  });

  it('returns null when no single key types the character', () => {
    for (const char of ['ế', 'đ', '€', '', 'ab']) expect(strokeForChar(char)).toBeNull();
  });
});

describe('fingerInChord', () => {
  it.each([
    ['KeyX', 'left-ring'],
    ['KeyZ', 'left-ring'],
    ['KeyA', 'left-ring'],
    ['KeyC', 'left-middle'],
    ['KeyV', 'left-index'],
    ['Backspace', 'right-pinky'],
  ])('presses %s with the %s while left Ctrl is held', (code, finger) => {
    const codes = ['ControlLeft', code];
    expect(fingerInChord(code, codes)).toBe(finger);
    expect(fingerInChord('ControlLeft', codes)).toBe('left-pinky');
  });

  it('keeps the usual finger when the other hand holds the modifier', () => {
    expect(fingerInChord('KeyA', ['ControlRight', 'KeyA'])).toBe('left-pinky');
    expect(fingerInChord('Enter', ['ShiftLeft', 'Enter'])).toBe('right-pinky');
  });

  it('gives each key of a three-key shortcut its own finger', () => {
    const codes = ['ControlLeft', 'ShiftLeft', 'KeyZ'];
    expect(codes.map((code) => fingerInChord(code, codes))).toEqual([
      'left-pinky',
      'left-ring',
      'left-middle',
    ]);
  });
});
