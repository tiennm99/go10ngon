import { afterEach, describe, expect, it, vi } from 'vitest';
import { lessonToContinue, parseProgress, recordRun } from './progress.js';
import { parseSettings } from './settings.js';
import { readJson, writeJson } from './storage.js';

afterEach(() => vi.unstubAllGlobals());

describe('readJson and writeJson', () => {
  it('survive a storage that throws', () => {
    vi.stubGlobal('localStorage', {
      getItem() { throw new Error('blocked'); },
      setItem() { throw new Error('full'); },
    });
    expect(readJson('settings')).toBeNull();
    expect(writeJson('settings', {})).toBe(false);
  });

  it('survive a missing storage and broken JSON', () => {
    vi.stubGlobal('localStorage', undefined);
    expect(readJson('settings')).toBeNull();
    vi.stubGlobal('localStorage', { getItem: () => '{oops' });
    expect(readJson('settings')).toBeNull();
  });
});

describe('parseSettings', () => {
  const defaults = { method: 'vni', theme: 'system', showColors: true, variant: 'standard' };

  it.each([[null], [[]], ['x'], [{ method: 'viqr', theme: 3, showColors: 'yes' }]])('falls back for %j', (value) => {
    expect(parseSettings(value)).toEqual(defaults);
  });

  it('keeps valid values, false included', () => {
    const stored = { method: 'telex', theme: 'dark', showColors: false, variant: 'copilot' };
    expect(parseSettings(stored)).toEqual(stored);
  });
});

describe('progress', () => {
  const empty = parseProgress(null);

  it('drops broken entries and keeps the good ones', () => {
    const good = { wpm: 20, accuracy: 0.9, runs: 1 };
    const stored = { vni: { lessons: { a: good, b: { wpm: 'x' }, c: null, d: { ...good, accuracy: 7 } }, last: 4 } };
    expect(parseProgress(stored)).toEqual({ vni: { lessons: { a: good }, last: null }, telex: { lessons: {}, last: null } });
  });

  it('keeps the methods apart', () => {
    const { progress, isBest } = recordRun(empty, 'vni', 'a', { wpm: 10, accuracy: 1 });
    expect(progress.vni.lessons.a).toEqual({ wpm: 10, accuracy: 1, runs: 1 });
    expect(progress.telex.lessons).toEqual({});
    expect(isBest).toBe(false);
  });

  it('keeps the best run, weighing speed by accuracy', () => {
    const first = recordRun(empty, 'vni', 'a', { wpm: 20, accuracy: 1 }).progress;
    const careless = recordRun(first, 'vni', 'a', { wpm: 24, accuracy: 0.8 });
    expect(careless.isBest).toBe(false);
    expect(careless.progress.vni.lessons.a).toEqual({ wpm: 20, accuracy: 1, runs: 2 });
    expect(recordRun(first, 'vni', 'a', { wpm: 24, accuracy: 0.95 }).isBest).toBe(true);
  });

  it('continues with the open lesson, then the next one, then an earlier gap', () => {
    const lessons = ['a', 'b', 'c'].map((id) => ({ id }));
    const entry = { wpm: 1, accuracy: 1, runs: 1 };
    const next = (done, last) =>
      lessonToContinue(lessons, { lessons: Object.fromEntries(done.map((id) => [id, entry])), last }).id;
    expect(next([], null)).toBe('a');
    expect(next(['a'], 'b')).toBe('b');
    expect(next(['a', 'b'], 'b')).toBe('c');
    expect(next(['b', 'c'], 'c')).toBe('a');
    expect(next(['a', 'b', 'c'], 'c')).toBe('a');
  });
});
