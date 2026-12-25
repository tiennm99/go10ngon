import { isRecord } from './storage.js';

/** @typedef {import('../lessons/index.js').Lesson} Lesson */
/** @typedef {'vni' | 'telex'} Method */

/**
 * @typedef {object} LessonProgress
 * @property {number} wpm speed of the best run
 * @property {number} accuracy accuracy of the best run, 0 to 1
 * @property {number} runs finished runs
 */

/**
 * @typedef {object} MethodProgress
 * @property {Record<string, LessonProgress>} lessons results by lesson id
 * @property {string | null} last the lesson opened last
 */

/** @typedef {Record<Method, MethodProgress>} Progress */

const isPositive = (/** @type {unknown} */ value) => typeof value === 'number' && Number.isFinite(value) && value >= 0;

/**
 * @param {unknown} value what was stored for one method
 * @returns {MethodProgress} valid progress; broken entries are left out
 */
function parseMethod(value) {
  const stored = isRecord(value) ? value : {};
  const lessons = isRecord(stored.lessons) ? stored.lessons : {};
  return {
    lessons: Object.fromEntries(
      Object.entries(lessons).filter(
        ([, entry]) =>
          isRecord(entry) &&
          isPositive(entry.wpm) &&
          isPositive(entry.accuracy) &&
          entry.accuracy <= 1 &&
          isPositive(entry.runs),
      ),
    ),
    last: typeof stored.last === 'string' ? stored.last : null,
  };
}

/**
 * @param {unknown} value what was stored
 * @returns {Progress} valid progress for both methods
 */
export function parseProgress(value) {
  const stored = isRecord(value) ? value : {};
  return { vni: parseMethod(stored.vni), telex: parseMethod(stored.telex) };
}

// Speed that counts, so that a fast but careless run does not beat a clean one.
const score = (/** @type {{ wpm: number, accuracy: number }} */ { wpm, accuracy }) => wpm * accuracy;

/**
 * @param {Progress} progress the progress so far
 * @param {Method} method the input method used
 * @param {string} id the lesson
 * @param {{ wpm: number, accuracy: number }} result the finished run
 * @returns {{ progress: Progress, isBest: boolean }} new progress, and whether an earlier run was beaten
 */
export function recordRun(progress, method, id, { wpm, accuracy }) {
  const { lessons } = progress[method];
  const before = Object.hasOwn(lessons, id) ? lessons[id] : null;
  const isBetter = !before || score({ wpm, accuracy }) > score(before);
  const best = isBetter ? { wpm, accuracy } : { wpm: before.wpm, accuracy: before.accuracy };
  const entry = { ...best, runs: (before?.runs ?? 0) + 1 };
  return {
    progress: { ...progress, [method]: { lessons: { ...lessons, [id]: entry }, last: id } },
    isBest: before !== null && isBetter,
  };
}

/**
 * Picks the lesson for the "continue" action: the one left unfinished, or the next one not done yet.
 * @param {Lesson[]} lessons all lessons in learning order
 * @param {MethodProgress} progress the progress of the method
 * @returns {Lesson} the lesson; the first one again when all are done
 */
export function lessonToContinue(lessons, { lessons: done, last }) {
  const from = Math.max(0, lessons.findIndex(({ id }) => id === last));
  const isOpen = (/** @type {Lesson} */ { id }) => !Object.hasOwn(done, id);
  return lessons.slice(from).find(isOpen) ?? lessons.find(isOpen) ?? lessons[0];
}
