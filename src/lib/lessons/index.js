import { marksGroup } from './marks.js';
import { numbersGroup } from './numbers.js';
import { PASSAGES, passagesGroup, sentencesGroup } from './passages.js';
import { ROW_GROUPS } from './rows.js';
import { numpadGroup, specialKeysGroup } from './special-keys.js';
import { wordsGroup } from './words.js';

/**
 * @typedef {import('./exercises.js').Exercise} Exercise
 * @typedef {import('./exercises.js').Lesson} Lesson
 * @typedef {import('./exercises.js').LessonGroup} LessonGroup
 * @typedef {import('./exercises.js').Method} Method
 */

export { PASSAGES };

/**
 * The curriculum in learning order. Lessons whose keystrokes depend on the method have ids that start with
 * the method, so progress in one method never counts for the other.
 *
 * @param {Method} method The input method.
 * @returns {LessonGroup[]} The lesson groups.
 */
const buildGroups = (method) => [
  ...ROW_GROUPS,
  marksGroup(method),
  numbersGroup(method),
  wordsGroup(method),
  sentencesGroup(method),
  passagesGroup(method),
  specialKeysGroup,
  numpadGroup,
];

const GROUPS = { vni: buildGroups('vni'), telex: buildGroups('telex') };

/**
 * @param {Method} method The input method.
 * @returns {LessonGroup[]} The lesson groups in learning order.
 */
export const getGroups = (method) => GROUPS[method];
