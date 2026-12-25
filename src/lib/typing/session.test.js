import { describe, expect, it } from 'vitest';
import { keysFor } from '../vietnamese/matcher.js';
import { createSession, looksLikeIme } from './session.js';

const NO_MODIFIERS = { shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, repeat: false };

/**
 * @param {import('./session.js').Session} session the session to type in
 * @param {string} keys characters to press, with `\n` for Enter and `<` for Backspace
 * @param {number} [start] time of the first key
 * @param {number} [step] milliseconds between keys
 * @returns {string[]} the result of each key
 */
function type(session, keys, start = 1000, step = 100) {
  const names = { '\n': 'Enter', '<': 'Backspace' };
  return [...keys].map((char, i) => {
    const key = names[char] ?? char;
    return session.handleKey({ ...NO_MODIFIERS, key, code: 'Any', time: start + i * step }).result;
  });
}

const text = (value, method = 'vni') => createSession({ kind: 'text', text: value }, method);
const raw = (value) => createSession({ kind: 'raw', text: value }, 'telex');

describe('raw exercises', () => {
  it('takes literal characters without composing', () => {
    const session = raw('aa s1\n');
    expect(type(session, 'aa s1')).toEqual(Array(5).fill('accepted'));
    expect(session.state().expected).toEqual({ char: '\n' });
    expect(session.handleKey({ ...NO_MODIFIERS, key: 'Enter', code: 'NumpadEnter', time: 9 })).toEqual({
      result: 'accepted',
      finished: true,
    });
    expect(session.state()).toMatchObject({ finished: true, expected: null, index: 6 });
  });

  it('does not enter a wrong key', () => {
    const session = raw('fj');
    expect(type(session, 'jF')).toEqual(['wrong', 'wrong']);
    expect(session.state()).toMatchObject({ index: 0, expected: { char: 'f' } });
    expect(session.state().stats.errorsByKey).toEqual({ f: 2 });
  });
});

describe('numpad and main keys', () => {
  const press = (session, key, code) => session.handleKey({ ...NO_MODIFIERS, key, code, time: 1 }).result;

  it('takes a numpad drill from the numpad only', () => {
    const session = createSession({ kind: 'raw', text: '4.\n' }, 'vni', { numpad: true });
    expect(press(session, '4', 'Digit4')).toBe('wrong');
    expect(press(session, '5', 'Numpad5')).toBe('wrong');
    expect(press(session, '4', 'Numpad4')).toBe('accepted');
    expect(press(session, '.', 'Period')).toBe('wrong');
    expect(press(session, ',', 'NumpadDecimal')).toBe('accepted');
    expect(press(session, 'Enter', 'Enter')).toBe('wrong');
    expect(press(session, 'Enter', 'NumpadEnter')).toBe('accepted');
    expect(session.state()).toMatchObject({ finished: true, stats: { errorsByKey: { 4: 2, '.': 1, '\n': 1 } } });
  });

  it('takes other literal drills from the main keys, and text from either', () => {
    const drill = raw('1');
    expect(press(drill, '1', 'Numpad1')).toBe('wrong');
    expect(press(drill, '1', 'Digit1')).toBe('accepted');
    expect(press(text('1'), '1', 'Numpad1')).toBe('accepted');
  });
});

describe('text exercises', () => {
  it.each(['vni', 'telex'])('types a sentence in %s', (method) => {
    const session = text('Đường về, số 10!\nHoà bình.', method);
    const keys = ['Đường', ' ', 'về', ', ', 'số', ' 10!\n', 'Hoà', ' ', 'bình', '.']
      .map((part) => keysFor(part, method) ?? part)
      .join('');
    expect(new Set(type(session, keys))).toEqual(new Set(['accepted']));
    const { finished, stats, units } = session.state();
    expect(finished).toBe(true);
    expect(stats).toMatchObject({ errors: 0, accuracy: 1, keystrokes: keys.length });
    expect(units.every(({ status }) => status === 'done')).toBe(true);
    expect(units.map(({ target }) => target).join('')).toBe('Đường về, số 10!\nHoà bình.');
  });

  it('follows every key of nextKey to the end', () => {
    const session = text('Thuở ấy, người uống rượu ở quán "Xoong" 24 giờ.', 'telex');
    for (let i = 0; !session.state().finished && i < 200; i += 1) {
      const { char } = session.state().expected;
      expect(type(session, char)).toEqual(['accepted']);
    }
    expect(session.state().finished).toBe(true);
  });

  it('shows the composed text of the current word', () => {
    const session = text('tiếng việt');
    type(session, 'tie6');
    expect(session.state().units).toEqual([
      { target: 'tiếng', typed: 'tiê', status: 'current' },
      { target: ' ', typed: '', status: 'pending' },
      { target: 'việt', typed: '', status: 'pending' },
    ]);
    type(session, 'ng1');
    expect(session.state()).toMatchObject({ index: 0, expected: { char: ' ' } });
    type(session, ' ');
    expect(session.state()).toMatchObject({ index: 2, expected: { char: 'v' } });
  });

  it('keeps the word after a wrong key and counts the expected key', () => {
    const session = text('mà ta');
    expect(type(session, 'mx1 a2')).toEqual(['accepted', 'wrong', 'wrong', 'wrong', 'accepted', 'accepted']);
    expect(session.state().stats).toMatchObject({ errors: 3, keystrokes: 6, accuracy: 0.5, errorsByKey: { a: 3 } });
  });

  it('rejects a space before the word has its marks', () => {
    const session = text('mà ta');
    expect(type(session, 'ma ')).toEqual(['accepted', 'accepted', 'wrong']);
    expect(session.state().expected).toEqual({ char: '2' });
  });

  it('undoes one key per Backspace without counting it', () => {
    const session = text('đi ta');
    expect(type(session, 'd9<')).toEqual(['accepted', 'accepted', 'accepted']);
    expect(session.state().units[0].typed).toBe('d');
    expect(session.state().stats).toMatchObject({ keystrokes: 2, errors: 0 });
    expect(type(session, '<<')).toEqual(['accepted', 'ignored']);
    type(session, 'di9 ');
    expect(type(session, '<')).toEqual(['ignored']);
    expect(session.state().index).toBe(2);
  });

  it('reads a digit as text when the word cannot take it as a mark', () => {
    const session = text('A1 B2');
    expect(type(session, 'A1 B2')).toEqual(Array(5).fill('accepted'));
    expect(session.state().finished).toBe(true);
  });

  it('rejects a mark after a complete word', () => {
    const session = text('ma ta');
    expect(type(session, 'ma1')).toEqual(['accepted', 'accepted', 'wrong']);
    expect(session.state().stats.errorsByKey).toEqual({ ' ': 1 });
    expect(session.state().units[0].typed).toBe('ma');
  });

  it('needs the right case', () => {
    const session = text('Đà', 'telex');
    expect(type(session, 'dDdAaf')).toEqual(['wrong', 'accepted', 'accepted', 'wrong', 'accepted', 'accepted']);
    expect(session.state().finished).toBe(true);
  });

  it('ignores auto-repeat, bare modifiers, shortcuts and other named keys', () => {
    const session = text('ca');
    const press = (input) => session.handleKey({ ...NO_MODIFIERS, code: 'Any', time: 1, ...input }).result;
    expect(press({ key: 'c', repeat: true })).toBe('ignored');
    for (const key of ['Shift', 'Control', 'CapsLock', 'Meta', 'Fn', 'Tab', 'ArrowLeft', 'F5', 'Escape', 'Process']) {
      expect(press({ key }), key).toBe('ignored');
    }
    for (const flag of ['ctrlKey', 'altKey', 'metaKey']) expect(press({ key: 'c', [flag]: true })).toBe('ignored');
    expect(session.state().stats).toMatchObject({ keystrokes: 0, errors: 0, startedAt: null });
  });

  it('can finish pasted text with typographic and foreign characters', () => {
    const session = text('“Cà\u00a0phê” – über…\r\n😀kilômét'.normalize('NFD'));
    expect(session.state().units.map(({ target }) => target).join('')).toBe('"Cà phê" - uber...\nkilômét');
    expect(new Set(type(session, '"Ca2 phe6" - uber...\nkilo6me1t'))).toEqual(new Set(['accepted']));
    expect(session.state().finished).toBe(true);
  });

  it('survives a very long run of letters', () => {
    const session = text('a'.repeat(5000), 'telex');
    expect(session.state().units.map(({ target }) => target).join('')).toHaveLength(5000);
    for (let i = 0; i < 100; i += 1) expect(type(session, session.state().expected.char)).toEqual(['accepted']);
  });

  it.each(['text', 'raw'])('finishes an empty %s at once', (kind) => {
    const session = createSession({ kind, text: '' }, 'vni');
    expect(session.state()).toEqual({
      units: [],
      index: 0,
      expected: null,
      finished: true,
      stats: { startedAt: null, elapsedMs: 0, keystrokes: 0, errors: 0, accuracy: 1, wpm: 0, errorsByKey: {} },
    });
    expect(session.handleKey({ ...NO_MODIFIERS, key: 'a', code: 'KeyA', time: 1 })).toEqual({
      result: 'ignored',
      finished: true,
    });
  });
});

describe('stats', () => {
  it('starts the clock at the first accepted key and measures target characters', () => {
    const session = text('hoà bình');
    type(session, 'x', 0);
    expect(session.state().stats).toMatchObject({ startedAt: null, elapsedMs: 0, wpm: 0, accuracy: 0 });
    type(session, 'hoa2 binh2', 5000, 1000);
    const { stats } = session.state();
    expect(stats).toMatchObject({ startedAt: 5000, elapsedMs: 9000, keystrokes: 11, errors: 1 });
    expect(stats.wpm).toBeCloseTo(8 / 5 / (9 / 60));
    expect(stats.accuracy).toBeCloseTo(10 / 11);
  });

  it('stops counting once finished', () => {
    const session = raw('ab');
    type(session, 'abc');
    expect(session.state().stats).toMatchObject({ keystrokes: 2, elapsedMs: 100 });
  });
});

describe('chords', () => {
  const chords = [
    { codes: ['ControlLeft', 'KeyC'], label: 'Ctrl+C', hint: 'Copy' },
    { codes: ['ShiftLeft', 'Enter'], label: 'Shift+Enter' },
    { codes: ['Tab'], label: 'Tab' },
  ];
  const start = () => {
    const session = createSession({ kind: 'chords', chords }, 'vni');
    const press = (input) => session.handleKey({ ...NO_MODIFIERS, time: 1, ...input }).result;
    return { session, press };
  };

  it.each(['Left', 'Right'])('accepts the %s modifier', (side) => {
    const { session, press } = start();
    expect(session.state().expected).toEqual({ chord: chords[0] });
    expect(press({ key: 'Control', code: `Control${side}`, ctrlKey: true })).toBe('ignored');
    expect(press({ key: 'c', code: 'KeyC', ctrlKey: true })).toBe('accepted');
    expect(press({ key: 'Shift', code: `Shift${side}`, shiftKey: true })).toBe('ignored');
    expect(press({ key: 'Enter', code: 'Enter', shiftKey: true })).toBe('accepted');
    expect(press({ key: 'Tab', code: 'Tab' })).toBe('accepted');
    expect(session.state()).toMatchObject({ finished: true, expected: null, stats: { errors: 0, keystrokes: 3 } });
  });

  it('rejects a missing modifier, an extra modifier and a wrong main key', () => {
    const { session, press } = start();
    expect(press({ key: 'c', code: 'KeyC' })).toBe('wrong');
    expect(press({ key: 'C', code: 'KeyC', ctrlKey: true, shiftKey: true })).toBe('wrong');
    expect(press({ key: 'v', code: 'KeyV', ctrlKey: true })).toBe('wrong');
    expect(session.state()).toMatchObject({ index: 0, stats: { errorsByKey: { 'Ctrl+C': 3 } } });
  });

  it('ignores auto-repeat and the Copilot key', () => {
    const { session, press } = start();
    expect(press({ key: 'c', code: 'KeyC', ctrlKey: true, repeat: true })).toBe('ignored');
    expect(press({ key: 'F23', code: 'F23', shiftKey: true, metaKey: true })).toBe('ignored');
    expect(session.state().stats.keystrokes).toBe(0);
  });
});

describe('looksLikeIme', () => {
  it.each([
    [{ key: 'a', code: 'KeyA', isComposing: true }, true],
    [{ key: 'Process', code: 'KeyA', isComposing: false }, true],
    [{ key: 'ắ', code: 'KeyA', isComposing: false }, true],
    [{ key: 'a', code: '', isComposing: false }, true],
    [{ key: 'a', code: 'KeyA', isComposing: false }, false],
    [{ key: ' ', code: 'Space', isComposing: false }, false],
    [{ key: 'Backspace', code: '', isComposing: false }, false],
    [{ key: 'Enter', code: 'Enter' }, false],
  ])('for %o is %s', (event, expected) => {
    expect(looksLikeIme(event)).toBe(expected);
  });
});
