import { describe, expect, it } from 'vitest';
import { summarize, weakestKeys } from './summary.js';

const stats = (fields) => ({
  startedAt: 0, elapsedMs: 60000, keystrokes: 100, errors: 0, accuracy: 1, wpm: 20, errorsByKey: {}, ...fields,
});

describe('summarize', () => {
  it('weights speed by time and accuracy by keystrokes', () => {
    const result = summarize([
      stats({ wpm: 30, errors: 10 }),
      stats({ wpm: 10, elapsedMs: 180000, keystrokes: 300, errors: 10 }),
    ]);
    expect(result).toEqual({ wpm: 15, accuracy: 0.95, errors: 20, keystrokes: 400, elapsedMs: 240000 });
  });

  it('has no speed without time', () => {
    expect(summarize([])).toMatchObject({ wpm: 0, accuracy: 1 });
  });
});

describe('weakestKeys', () => {
  it('adds the exercises up and names the fingers', () => {
    const result = weakestKeys([stats({ errorsByKey: { f: 2, T: 3 } }), stats({ errorsByKey: { f: 2 } })], []);
    expect(result).toEqual([
      { name: 'f', codes: ['KeyF'], fingers: ['left-index'], errors: 4 },
      { name: 'T', codes: ['ShiftRight', 'KeyT'], fingers: ['right-pinky', 'left-index'], errors: 3 },
    ]);
  });

  it('looks up shortcuts and numpad digits', () => {
    const chords = [{ codes: ['ControlLeft', 'KeyX'], label: 'Ctrl+X' }];
    expect(weakestKeys([stats({ errorsByKey: { 'Ctrl+X': 1 } })], [{ kind: 'chords', chords }])[0].fingers).toEqual([
      'left-pinky',
      'left-ring',
    ]);
    expect(weakestKeys([stats({ errorsByKey: { 5: 1 } })], [], { numpad: true })[0].codes).toEqual(['Numpad5']);
  });

  it('keeps the list short', () => {
    const errorsByKey = Object.fromEntries([...'abcdefgh'].map((char) => [char, 1]));
    expect(weakestKeys([stats({ errorsByKey })], [])).toHaveLength(5);
  });
});
