import { getGroups, PASSAGES } from './lessons/index.js';
import { links } from './router.js';
import { prepareCustomText } from './typing/typable-text.js';

/** @typedef {import('./lessons/index.js').Method} Method */

/**
 * @typedef {object} Run
 * @property {string} title what is practised
 * @property {string} intro advice shown while typing
 * @property {import('./lessons/index.js').Exercise[]} exercises the parts, in order
 * @property {Method} method the input method the parts are typed with
 * @property {boolean} numpad whether digits are typed on the numpad
 * @property {string | null} lessonId the lesson, or null in free practice
 * @property {string} href link that starts this run
 * @property {string} exitHref where Esc goes
 * @property {{ href: string, title: string }} next where to go afterwards
 */

const FREE_INTRO =
  'Gõ đều tay và nhìn vào chữ mẫu, không nhìn xuống bàn phím. Dấu gõ ngay sau nguyên âm hay ở cuối từ đều được.';
const BACK_TO_FREE = { href: links.free, title: 'Chọn đoạn khác' };

/**
 * @param {string} id the lesson
 * @param {Method} preferred the method in the settings
 * @returns {Run | null} the run, or null when there is no such lesson
 */
export function lessonRun(id, preferred) {
  const methods = /** @type {const} */ ([preferred, 'vni', 'telex']);
  for (const method of methods) {
    const lessons = getGroups(method).flatMap((group) => group.lessons);
    const at = lessons.findIndex((lesson) => lesson.id === id);
    if (at === -1) continue;
    const { title, intro, exercises, numpad = false } = lessons[at];
    const next = lessons[at + 1];
    return {
      title,
      intro,
      exercises,
      method,
      numpad,
      lessonId: id,
      href: links.lesson(id),
      exitHref: links.home,
      next: next
        ? { href: links.lesson(next.id), title: `Bài tiếp: ${next.title}` }
        : { href: links.free, title: 'Luyện tự do' },
    };
  }
  return null;
}

/**
 * @param {string} id the passage
 * @param {Method} method the input method
 * @returns {Run | null} the run, or null when there is no such passage
 */
export function passageRun(id, method) {
  const passage = PASSAGES.find((entry) => entry.id === id);
  if (!passage) return null;
  return {
    title: passage.title,
    intro: FREE_INTRO,
    exercises: [{ kind: 'text', text: passage.text }],
    method,
    numpad: false,
    lessonId: null,
    href: links.passage(id),
    exitHref: links.free,
    next: BACK_TO_FREE,
  };
}

/**
 * @param {string} text the learner's own text
 * @param {Method} method the input method
 * @returns {Run | null} the run, or null when nothing in the text can be typed
 */
export function customRun(text, method) {
  const { parts } = prepareCustomText(text);
  if (parts.length === 0) return null;
  return {
    title: 'Văn bản của bạn',
    intro: FREE_INTRO,
    exercises: parts.map((part) => ({ kind: 'text', text: part })),
    method,
    numpad: false,
    lessonId: null,
    href: links.custom,
    exitHref: links.free,
    next: BACK_TO_FREE,
  };
}
