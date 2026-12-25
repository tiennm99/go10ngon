import { describe, expect, it } from 'vitest';
import { belongsToExercise, isNumLockOff } from './key-policy.js';

const text = { kind: 'text', text: 'a' };
const chords = {
  kind: 'chords',
  chords: [
    { codes: ['ControlLeft', 'KeyC'], label: 'Ctrl+C' },
    { codes: ['Tab'], label: 'Tab' },
  ],
};

describe('belongsToExercise', () => {
  it.each([
    ['a letter', { key: 'a', code: 'KeyA' }],
    ['the quick-find key', { key: '/', code: 'Slash' }],
    ['Space', { key: ' ', code: 'Space' }],
    ['Enter', { key: 'Enter', code: 'Enter' }],
    ['Backspace', { key: 'Backspace', code: 'Backspace' }],
  ])('takes %s in a text', (_, event) => {
    expect(belongsToExercise(event, text)).toBe(true);
  });

  it.each([
    ['Tab', { key: 'Tab', code: 'Tab' }],
    ['PageDown', { key: 'PageDown', code: 'PageDown' }],
    ['Ctrl+C', { key: 'c', code: 'KeyC', ctrlKey: true }],
    ['Cmd+R', { key: 'r', code: 'KeyR', metaKey: true }],
    ['F5', { key: 'F5', code: 'F5' }],
  ])('leaves %s to the browser in a text', (_, event) => {
    expect(belongsToExercise(event, text)).toBe(false);
  });

  it('takes the shortcuts of a chord exercise and slips next to them', () => {
    expect(belongsToExercise({ key: 'c', code: 'KeyC', ctrlKey: true }, chords)).toBe(true);
    expect(belongsToExercise({ key: 'd', code: 'KeyD', ctrlKey: true }, chords)).toBe(true);
    expect(belongsToExercise({ key: 'Tab', code: 'Tab' }, chords)).toBe(true);
  });

  it('leaves reload, developer tools and tab switching alone in a chord exercise', () => {
    expect(belongsToExercise({ key: 'r', code: 'KeyR', ctrlKey: true }, chords)).toBe(false);
    expect(belongsToExercise({ key: 'C', code: 'KeyC', ctrlKey: true, shiftKey: true }, chords)).toBe(false);
    expect(belongsToExercise({ key: 'F5', code: 'F5' }, chords)).toBe(false);
  });
});

describe('isNumLockOff', () => {
  it('spots a numpad key that moves the cursor', () => {
    expect(isNumLockOff({ key: 'ArrowLeft', code: 'Numpad4' })).toBe(true);
    expect(isNumLockOff({ key: '4', code: 'Numpad4' })).toBe(false);
    expect(isNumLockOff({ key: 'Enter', code: 'NumpadEnter' })).toBe(false);
  });
});
