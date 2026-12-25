/**
 * Shapes shared by every lesson file, and the small builders for exercises.
 *
 * @typedef {'vni' | 'telex'} Method
 * @typedef {{ kind: 'raw', text: string }} RawExercise
 * @typedef {{ kind: 'text', text: string }} TextExercise
 * @typedef {{ codes: string[], label: string, hint: string }} Chord
 * @typedef {{ kind: 'chords', chords: Chord[] }} ChordsExercise
 * @typedef {RawExercise | TextExercise | ChordsExercise} Exercise
 * @typedef {'acute' | 'grave' | 'hook' | 'tilde' | 'dot' | 'circumflex' | 'horn' | 'breve' | 'stroke'} Mark
 */

/**
 * `newKeys` and `newMarks` record what a lesson introduces. A new key is a lowercase letter, a digit, a
 * symbol, `' '`, `'\n'` for Enter, or `'Shift'` for capitals.
 *
 * @typedef {object} Lesson
 * @property {string} id A stable kebab-case id.
 * @property {string} title The Vietnamese title.
 * @property {string} intro One to three sentences on the finger technique.
 * @property {Exercise[]} exercises Two to five drills.
 * @property {string[]} newKeys Keys first used here.
 * @property {Mark[]} newMarks Vietnamese marks first used here.
 * @property {boolean} [numpad] The drills are typed on the numeric keypad.
 */

/**
 * @typedef {object} LessonGroup
 * @property {string} id A stable kebab-case id.
 * @property {string} title The Vietnamese title.
 * @property {string} description One line on what the group trains.
 * @property {Lesson[]} lessons Lessons in learning order.
 */

/**
 * @param {string} text Literal characters, typed without composition.
 * @returns {RawExercise} The exercise.
 */
export const raw = (text) => ({ kind: 'raw', text });

/**
 * @param {string} text Vietnamese text, composed with the learner's method.
 * @returns {TextExercise} The exercise.
 */
export const text = (text) => ({ kind: 'text', text });

/**
 * @param {Chord[]} chords Key presses in order.
 * @returns {ChordsExercise} The exercise.
 */
export const chords = (chords) => ({ kind: 'chords', chords });

/**
 * @param {Omit<Lesson, 'newKeys' | 'newMarks'> & Partial<Lesson>} fields Lesson fields; new keys and marks default to none.
 * @returns {Lesson} The complete lesson.
 */
export const lesson = (fields) => ({ newKeys: [], newMarks: [], ...fields });
