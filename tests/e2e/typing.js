import { strokeForChar } from '../../src/lib/keyboard/layout.js';
import { getGroups } from '../../src/lib/lessons/index.js';
import { keysFor } from '../../src/lib/vietnamese/matcher.js';

/** @typedef {import('@playwright/test').Page} Page */
/** @typedef {import('../../src/lib/vietnamese/engine.js').Method} Method */
/** @typedef {import('../../src/lib/typing/session.js').Exercise} Exercise */

/**
 * @param {Method} method the input method
 * @param {string} id the lesson
 * @returns {import('../../src/lib/lessons/index.js').Lesson} the lesson
 */
export function getLesson(method, id) {
  return getGroups(method)
    .flatMap((group) => group.lessons)
    .find((lesson) => lesson.id === id);
}

/**
 * Holds the first keys, presses the last one and lets go, as a hand would.
 * @param {Page} page the page
 * @param {string[]} codes key codes, held modifiers first
 */
export async function pressCodes(page, codes) {
  for (const code of codes) await page.keyboard.down(code);
  for (const code of [...codes].reverse()) await page.keyboard.up(code);
}

/**
 * @param {Page} page the page
 * @param {string} keys characters on the keyboard
 */
export async function typeKeys(page, keys) {
  for (const char of keys) await pressCodes(page, strokeForChar(char).codes);
}

/**
 * Types on the numpad with Num Lock on, which Playwright's keyboard cannot do.
 * @param {Page} page the page
 * @param {string} keys characters of the numpad, with `\n` for Enter
 */
export async function typeNumpad(page, keys) {
  for (const char of keys) {
    const [code] = strokeForChar(char, { numpad: true }).codes;
    await sendKey(page, { key: char === '\n' ? 'Enter' : char, code });
  }
}

/**
 * @param {string} text Vietnamese text
 * @param {Method} method the input method
 * @returns {string} the recommended keys
 */
export const keysForText = (text, method) =>
  text.replace(/\p{L}+/gu, (word) => keysFor(word, method));

/**
 * Types one part of a lesson, once it is on screen.
 * @param {Page} page the page
 * @param {Exercise[]} exercises all parts
 * @param {number} index the part to type
 * @param {Method} method the input method
 */
export async function typePart(page, exercises, index, method) {
  const exercise = exercises[index];
  await page.getByText(`Phần ${index + 1}/${exercises.length}`).waitFor();
  if (exercise.kind === 'chords') for (const { codes } of exercise.chords) await pressCodes(page, codes);
  else await typeKeys(page, exercise.kind === 'raw' ? exercise.text : keysForText(exercise.text, method));
}

/**
 * Starts a short text of the test's own.
 * @param {Page} page the page
 * @param {string} text the text
 */
export async function startCustomText(page, text) {
  await page.goto('#/tu-do');
  await page.getByLabel('Dán hoặc soạn văn bản tiếng Việt').fill(text);
  await page.getByRole('button', { name: 'Gõ văn bản này' }).click();
  await page.getByTestId('next-key').waitFor();
}

/**
 * Sends a key event that Playwright's keyboard cannot make, and tells whether the page took it.
 * @param {Page} page the page
 * @param {KeyboardEventInit} init the event fields
 * @returns {Promise<boolean>} whether the default action was prevented
 */
export const sendKey = (page, init) =>
  page.evaluate(
    (fields) =>
      !document.body.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...fields })),
    init,
  );
