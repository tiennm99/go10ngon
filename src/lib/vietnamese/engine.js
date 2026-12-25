/**
 * Turns raw keystrokes of one word into Vietnamese text, the way UniKey does with free marking on
 * and the old tone placement.
 *
 * A word is a list of letters, each with at most one shape mark, plus one tone for the whole word.
 * The tone gets its position only when the word is rendered, so it moves by itself as letters
 * arrive.
 */

/** @typedef {'vni' | 'telex'} Method */

/**
 * @typedef {object} Letter
 * @property {string} base lowercase ASCII character
 * @property {string} mark '' or a VNI shape digit: 6 circumflex, 7 horn, 8 breve, 9 bar
 * @property {boolean} upper whether it is a capital
 * @property {boolean} [viaW] an ư made by a lone Telex w, which a second w turns into a plain w
 */

/**
 * @typedef {object} WordState
 * @property {Letter[]} letters the letters in order
 * @property {number} tone 0 none, 1 sắc, 2 huyền, 3 hỏi, 4 ngã, 5 nặng
 */

/**
 * What a key did. `switch` replaces an existing shape or tone with another one and `clear` removes
 * the tone: only these two can repair a wrong mark.
 * @typedef {'append' | 'shape' | 'tone' | 'undo' | 'switch' | 'clear'} StepKind
 */

/** @typedef {{ state: WordState, kind: StepKind }} Step */

const COMBINING_SHAPES = { 6: '\u0302', 7: '\u031b', 8: '\u0306' };
const COMBINING_TONES = ['', '\u0301', '\u0300', '\u0309', '\u0303', '\u0323'];

/** Tone keys by method. The index is the tone number and index 0 clears the tone. */
export const TONE_KEYS = { vni: '012345', telex: 'zsfrxj' };

/** @type {Record<Method, Record<string, string[]>>} letter-and-mark pairs each shape key can make */
const SHAPE_KEYS = {
  vni: { 6: ['a6', 'e6', 'o6'], 7: ['o7', 'u7'], 8: ['a8'] },
  telex: { a: ['a6'], e: ['e6'], o: ['o6'], w: ['a8', 'o7', 'u7'] },
};
const BAR_KEYS = { vni: '9', telex: 'd' };

/** Every vowel group of a Vietnamese syllable, without the u of `qu` and the i of `gi`. */
const VOWEL_GROUPS = new Set(
  (
    'a ă â e ê i o ô ơ u ư y ' +
    'ai ao au ay âu ây eo êu ia iê iu oa oă oe oi oo ôi ơi ua uâ uê ui uô uơ uy ưa ưi ưu ươ yê ' +
    'iêu yêu oai oao oay oeo uây uêu uôi uya uyê uyu ươi ươu'
  ).split(' '),
);

/** The same groups and their beginnings with the shape marks removed. */
const PLAIN_VOWEL_GROUPS = new Set(
  [...VOWEL_GROUPS].flatMap((group) => {
    const plain = group.normalize('NFD').replace(/\p{M}/gu, '');
    return [1, 2, 3].map((length) => plain.slice(0, length));
  }),
);

const CODAS = new Set(['', 'c', 'ch', 'k', 'm', 'n', 'ng', 'nh', 'p', 't']);

/** @type {WordState} */
export const EMPTY_WORD = { letters: [], tone: 0 };

/**
 * @param {Letter | undefined} letter the letter to look at
 * @returns {boolean} whether the letter is a vowel
 */
const isVowel = (letter) => letter !== undefined && 'aeiouy'.includes(letter.base);

/**
 * @param {Letter} letter the letter to look at
 * @param {number} [tone] the tone number
 * @returns {string} the letter as NFC text
 */
function renderLetter({ base, mark, upper }, tone = 0) {
  const shaped = mark === '9' ? 'đ' : base + (COMBINING_SHAPES[mark] ?? '');
  const text = (shaped + COMBINING_TONES[tone]).normalize('NFC');
  return upper ? text.toUpperCase() : text;
}

/**
 * Finds the first vowel group. The u of `qu` and the i of `gi` belong to the onset when another
 * vowel follows.
 * @param {Letter[]} letters the letters of the word
 * @returns {{ start: number, end: number, coda: string, isSyllable: boolean }} the bounds of the
 *   vowel group, what follows it, and whether marks may still apply to this word
 */
function splitWord(letters) {
  let start = 0;
  while (start < letters.length && !isVowel(letters[start])) start += 1;
  if (start === 1 && isVowel(letters[2]) && !letters[1].mark) {
    const onset = letters[0].base + letters[1].base;
    if (onset === 'qu' || onset === 'gi') start = 2;
  }
  let end = start;
  while (isVowel(letters[end])) end += 1;
  const coda = letters
    .slice(end)
    .map((letter) => letter.base)
    .join('');
  const isSyllable = CODAS.has(coda) && letters.every((letter) => /[a-z]/.test(letter.base));
  return { start, end, coda, isSyllable };
}

/**
 * @param {Letter[]} letters the letters of the word
 * @returns {number} index of the letter that carries the tone in the old style, or -1
 */
function tonePosition(letters) {
  const { start, end, coda } = splitWord(letters);
  if (start === end) return -1;
  for (let i = end - 1; i >= start; i -= 1) if (letters[i].mark) return i;
  const length = end - start;
  if (length === 1) return start;
  if (length === 2) return coda ? start + 1 : start;
  return coda ? end - 1 : start + 1;
}

/**
 * @param {WordState} state the word so far
 * @returns {string} the word as NFC text
 */
export function renderWord({ letters, tone }) {
  const position = tone ? tonePosition(letters) : -1;
  return letters.map((letter, i) => renderLetter(letter, i === position ? tone : 0)).join('');
}

/**
 * Reads one character of Vietnamese text.
 * @param {string} char one character
 * @returns {{ letter: Letter, tone: number } | null} null when it is not a letter VNI or Telex can make
 */
export function parseLetter(char) {
  const lower = char.toLowerCase();
  const upper = lower !== char;
  if (lower === 'đ') return { letter: { base: 'd', mark: '9', upper }, tone: 0 };
  const [base, ...marks] = lower.normalize('NFD');
  if (!/^[a-z]$/.test(base ?? '')) return null;
  let mark = '';
  let tone = 0;
  for (const combining of marks) {
    const shape = Object.keys(COMBINING_SHAPES).find((key) => COMBINING_SHAPES[key] === combining);
    if (shape && !mark && SHAPE_KEYS.vni[shape].includes(base + shape)) mark = shape;
    else if (!tone && 'aeiouy'.includes(base)) tone = COMBINING_TONES.indexOf(combining);
    else return null;
    if (tone < 0) return null;
  }
  return { letter: { base, mark, upper }, tone };
}

/**
 * Reads a whole word. The tone may sit on any letter.
 * @param {string} word a word in any tone placement
 * @returns {WordState | null} null when it has a character that is not a letter, or two tones
 */
export function parseWord(word) {
  const letters = [];
  let tone = 0;
  for (const char of word.normalize('NFC')) {
    const parsed = parseLetter(char);
    if (!parsed || (tone && parsed.tone)) return null;
    letters.push(parsed.letter);
    tone ||= parsed.tone;
  }
  return { letters, tone };
}

/**
 * @param {string} word a word in any tone placement
 * @returns {boolean} whether the word has the shape of one syllable with a known vowel group
 */
export function isSyllable(word) {
  const letters = parseWord(word.toLowerCase())?.letters;
  if (!letters) return false;
  const { start, end, isSyllable: wellFormed } = splitWord(letters);
  return wellFormed && VOWEL_GROUPS.has(renderWord({ letters: letters.slice(start, end), tone: 0 }));
}

/**
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @returns {Step} the state with the key added as a plain character
 */
function append({ letters, tone }, key) {
  const base = key.toLowerCase();
  const next = [...letters, { base, mark: '', upper: base !== key }];
  // An open `uơ` (thuở) becomes `ươ` as soon as something follows it (thương, người).
  const { start, end } = splitWord(next);
  const isOpen = next.length === start + 2;
  if (!isOpen && end >= start + 2 && next[start].base === 'u' && next[start + 1].base === 'o') {
    if (next[start + 1].mark === '7') next[start] = { ...next[start], mark: '7' };
  }
  return { state: { letters: next, tone }, kind: 'append' };
}

/**
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @param {(letter: Letter, index: number) => boolean} isMarked which letters lose their mark
 * @returns {Step} the state with the marks removed and the key added as a plain character
 */
function undoShape({ letters, tone }, key, isMarked) {
  const plain = letters.map((letter, i) => (isMarked(letter, i) ? { ...letter, mark: '' } : letter));
  return { state: append({ letters: plain, tone }, key).state, kind: 'undo' };
}

/**
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @returns {Step | null} đ, its undo, or null when the word does not start with one d
 */
function applyBar(state, key) {
  const { letters, tone } = state;
  if (letters[0]?.base !== 'd' || letters[1]?.base === 'd') return null;
  if (letters[0].mark) return undoShape(state, key, (_, i) => i === 0);
  return { state: { letters: [{ ...letters[0], mark: '9' }, ...letters.slice(1)], tone }, kind: 'shape' };
}

/**
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @param {string[]} shapes the letter-and-mark pairs the key can make
 * @returns {Step | null} null when no vowel of the word takes the mark
 */
function applyShape(state, key, shapes) {
  const { letters, tone } = state;
  const { start, end, coda } = splitWord(letters);
  const group = letters.slice(start, end);

  /**
   * @param {string[]} marks new marks of the vowel group
   * @returns {Step} the state with those marks
   */
  const withMarks = (marks) => ({
    state: {
      letters: letters.map((letter, i) =>
        i >= start && i < end ? { ...letter, mark: marks[i - start] } : letter,
      ),
      tone,
    },
    kind: group.some((letter, i) => letter.mark && letter.mark !== marks[i]) ? 'switch' : 'shape',
  });
  const current = group.map((letter) => letter.mark);

  if (shapes.includes('u7') && group[0]?.base === 'u' && group[1]?.base === 'o') {
    const isOpen = group.length === 2 && !coda;
    const marks = [isOpen ? current[0] : '7', '7', ...current.slice(2)];
    if (marks.some((mark, i) => mark !== current[i])) return withMarks(marks);
  } else {
    for (let i = 0; i < group.length; i += 1) {
      const shape = shapes.find((pair) => pair[0] === group[i].base);
      if (!shape || shape[1] === current[i]) continue;
      const marks = current.with(i, shape[1]);
      // ươ turns into uô as a whole.
      if (shape === 'o6' && i > 0 && group[i - 1].base === 'u') marks[i - 1] = '';
      const step = withMarks(marks);
      const vowels = step.state.letters.slice(start, end).map((letter) => ({ ...letter, upper: false }));
      if (VOWEL_GROUPS.has(renderWord({ letters: vowels, tone: 0 }))) return step;
    }
  }

  const isMarked = (letter, i) => i >= start && i < end && shapes.includes(letter.base + letter.mark);
  return letters.some(isMarked) ? undoShape(state, key, isMarked) : null;
}

/**
 * A Telex w with no vowel before it is ư, and a second one gives a plain w. The i of a bare `gi` does
 * not count, since it belongs to the onset (giữ, giường).
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @returns {Step | null} null when the w is not such a shortcut
 */
function applyLoneW({ letters, tone }, key) {
  const last = letters.at(-1);
  if (last?.viaW && last.mark) {
    const plain = { base: 'w', mark: '', upper: last.upper };
    return { state: { letters: [...letters.slice(0, -1), plain], tone }, kind: 'undo' };
  }
  const isGi = letters.length === 2 && letters[0].base === 'g' && letters[1].base === 'i';
  if (!isGi && letters.some((letter) => isVowel(letter) || letter.base === 'w')) return null;
  const letter = { base: 'u', mark: '7', upper: key === 'W', viaW: true };
  return { state: { letters: [...letters, letter], tone }, kind: 'shape' };
}

/**
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @param {number} tone the tone number
 * @returns {Step | null} null when the word cannot take a tone
 */
function applyTone(state, key, tone) {
  const { letters } = state;
  const { start, end } = splitWord(letters);
  const vowels = letters
    .slice(start, end)
    .map((letter) => letter.base)
    .join('');
  if (!PLAIN_VOWEL_GROUPS.has(vowels)) return null;
  if (tone === 0) return state.tone ? { state: { letters, tone: 0 }, kind: 'clear' } : null;
  if (tone === state.tone) return { state: append({ letters, tone: 0 }, key).state, kind: 'undo' };
  return { state: { letters, tone }, kind: state.tone ? 'switch' : 'tone' };
}

/**
 * Adds one key to a word.
 * @param {WordState} state the word so far
 * @param {string} key one character
 * @param {Method} method the input method
 * @returns {Step} the new state and what the key did
 */
export function typeKey(state, key, method) {
  const lower = key.toLowerCase();
  let step = null;
  if (splitWord(state.letters).isSyllable) {
    const tone = TONE_KEYS[method].indexOf(lower);
    const shapes = SHAPE_KEYS[method][lower];
    if (tone >= 0) step = applyTone(state, key, tone);
    else if (lower === BAR_KEYS[method]) step = applyBar(state, key);
    else if (lower === 'w' && shapes) step = applyLoneW(state, key) ?? applyShape(state, key, shapes);
    else if (shapes) step = applyShape(state, key, shapes);
  }
  return step ?? append(state, key);
}

/**
 * @param {string} raw keys of one word
 * @param {Method} method the input method
 * @returns {WordState} the word those keys build
 */
export function typeWord(raw, method) {
  let state = EMPTY_WORD;
  for (const key of raw) state = typeKey(state, key, method).state;
  return state;
}

/**
 * @param {string} raw letters and VNI digits of one word, without spaces
 * @param {Method} method the input method
 * @returns {string} the composed text in NFC
 */
export function compose(raw, method) {
  return renderWord(typeWord(raw, method));
}
