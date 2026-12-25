/**
 * Full-size ANSI keyboard (104 keys) in key units: 1 unit is the pitch of a letter key.
 */

/**
 * @typedef {'left-pinky' | 'left-ring' | 'left-middle' | 'left-index' | 'thumb'
 *   | 'right-index' | 'right-middle' | 'right-ring' | 'right-pinky'} Finger
 */

/**
 * @typedef {object} Key
 * @property {string} code `KeyboardEvent.code`, or the made-up ids `Fn` and `Copilot`
 * @property {string} label main legend
 * @property {string} shiftLabel legend of the shifted character, or an empty string
 * @property {number} x left edge
 * @property {number} y top edge
 * @property {number} w width
 * @property {number} h height
 * @property {Finger} finger finger that presses the key
 * @property {string | null} char character typed without Shift
 * @property {string | null} shiftChar character typed with Shift
 */

/** @typedef {'standard' | 'copilot'} Variant */

/** @type {Record<Finger, { name: string, hand: 'left' | 'right' }>} */
export const FINGERS = {
  'left-pinky': { name: 'ngón út trái', hand: 'left' },
  'left-ring': { name: 'ngón áp út trái', hand: 'left' },
  'left-middle': { name: 'ngón giữa trái', hand: 'left' },
  'left-index': { name: 'ngón trỏ trái', hand: 'left' },
  // Either thumb may press Space; the site teaches the right one.
  thumb: { name: 'ngón cái', hand: 'right' },
  'right-index': { name: 'ngón trỏ phải', hand: 'right' },
  'right-middle': { name: 'ngón giữa phải', hand: 'right' },
  'right-ring': { name: 'ngón áp út phải', hand: 'right' },
  'right-pinky': { name: 'ngón út phải', hand: 'right' },
};

export const BOARD = { width: 22.5, height: 6.5 };

const NAV_X = 15.25;
const PAD_X = 18.5;

/** Top edge of each row; the function row stands half a unit apart. */
const ROW_Y = { fn: 0, number: 1.5, top: 2.5, home: 3.5, bottom: 4.5, space: 5.5 };

/** @type {Record<string, Finger>} */
const SHORT = {
  LP: 'left-pinky',
  LR: 'left-ring',
  LM: 'left-middle',
  LI: 'left-index',
  T: 'thumb',
  RI: 'right-index',
  RM: 'right-middle',
  RR: 'right-ring',
  RP: 'right-pinky',
};

/**
 * @param {string} code key code
 * @param {string} label main legend
 * @param {string} finger short finger name, a key of SHORT
 * @param {number} x left edge
 * @param {number} y top edge
 * @param {Partial<Key>} [extra] other fields to set
 * @returns {Key} the key
 */
function key(code, label, finger, x, y, extra = {}) {
  return {
    code,
    label,
    shiftLabel: '',
    x,
    y,
    w: 1,
    h: 1,
    finger: SHORT[finger],
    char: null,
    shiftChar: null,
    ...extra,
  };
}

/**
 * Places keys side by side.
 * @param {number} x left edge of the first key
 * @param {number} y top edge
 * @param {[string, string, string, Partial<Key>?][]} specs code, label, short finger, other fields
 * @returns {Key[]} the keys
 */
function row(x, y, specs) {
  let left = x;
  return specs.map(([code, label, finger, extra]) => {
    const placed = key(code, label, finger, left, y, extra);
    left += placed.w;
    return placed;
  });
}

/**
 * @param {string} letters lowercase letters
 * @param {string[]} fingers short finger name of each letter
 * @returns {[string, string, string, Partial<Key>][]} specs for `row`
 */
function letterSpecs(letters, fingers) {
  return [...letters].map((char, i) => {
    const upper = char.toUpperCase();
    return [`Key${upper}`, upper, fingers[i], { char, shiftChar: upper }];
  });
}

/**
 * @param {string} code key code
 * @param {string} char character without Shift
 * @param {string} shiftChar character with Shift
 * @param {string} finger short finger name
 * @param {number} [w] width
 * @returns {[string, string, string, Partial<Key>]} spec for `row`
 */
function symbol(code, char, shiftChar, finger, w = 1) {
  return [code, char, finger, { char, shiftChar, shiftLabel: shiftChar, w }];
}

const LETTER_FINGERS = ['LP', 'LR', 'LM', 'LI', 'LI', 'RI', 'RI', 'RM', 'RR', 'RP'];

/** @type {[number, [string, string][]][]} */
const FUNCTION_GROUPS = [
  [0, [['Escape', 'LP']]],
  [2, [['F1', 'LP'], ['F2', 'LR'], ['F3', 'LM'], ['F4', 'LI']]],
  [6.5, [['F5', 'LI'], ['F6', 'RI'], ['F7', 'RI'], ['F8', 'RM']]],
  [11, [['F9', 'RR'], ['F10', 'RP'], ['F11', 'RP'], ['F12', 'RP']]],
];

const functionRow = FUNCTION_GROUPS.flatMap(([x, specs]) =>
  row(x, ROW_Y.fn, specs.map(([code, finger]) => [code, code === 'Escape' ? 'Esc' : code, finger])),
);

const mainBlock = [
  ...row(0, ROW_Y.number, [
    symbol('Backquote', '`', '~', 'LP'),
    ...[...'1234567890'].map((digit, i) =>
      symbol(`Digit${digit}`, digit, '!@#$%^&*()'[i], LETTER_FINGERS[i]),
    ),
    symbol('Minus', '-', '_', 'RP'),
    symbol('Equal', '=', '+', 'RP'),
    ['Backspace', 'Backspace', 'RP', { w: 2 }],
  ]),
  ...row(0, ROW_Y.top, [
    ['Tab', 'Tab', 'LP', { w: 1.5, char: '\t' }],
    ...letterSpecs('qwertyuiop', LETTER_FINGERS),
    symbol('BracketLeft', '[', '{', 'RP'),
    symbol('BracketRight', ']', '}', 'RP'),
    symbol('Backslash', '\\', '|', 'RP', 1.5),
  ]),
  ...row(0, ROW_Y.home, [
    ['CapsLock', 'Caps', 'LP', { w: 1.75 }],
    ...letterSpecs('asdfghjkl', LETTER_FINGERS),
    symbol('Semicolon', ';', ':', 'RP'),
    symbol('Quote', "'", '"', 'RP'),
    ['Enter', 'Enter', 'RP', { w: 2.25, char: '\n' }],
  ]),
  ...row(0, ROW_Y.bottom, [
    ['ShiftLeft', 'Shift', 'LP', { w: 2.25 }],
    ...letterSpecs('zxcvbnm', LETTER_FINGERS),
    symbol('Comma', ',', '<', 'RM'),
    symbol('Period', '.', '>', 'RR'),
    symbol('Slash', '/', '?', 'RP'),
    ['ShiftRight', 'Shift', 'RP', { w: 2.75 }],
  ]),
  ...row(0, ROW_Y.space, [
    ['ControlLeft', 'Ctrl', 'LP', { w: 1.25 }],
    ['MetaLeft', 'Win', 'LP', { w: 1.25 }],
    ['AltLeft', 'Alt', 'T', { w: 1.25 }],
    ['Space', '', 'T', { w: 6.25, char: ' ' }],
    ['AltRight', 'Alt', 'T', { w: 1.25 }],
  ]),
];

/** @type {Record<Variant, Key[]>} */
const rightModifiers = {
  standard: row(11.25, ROW_Y.space, [
    ['MetaRight', 'Win', 'RP', { w: 1.25 }],
    ['ContextMenu', 'Menu', 'RP', { w: 1.25 }],
    ['ControlRight', 'Ctrl', 'RP', { w: 1.25 }],
  ]),
  copilot: row(11.25, ROW_Y.space, [
    ['Fn', 'Fn', 'RP', { w: 1.25 }],
    ['Copilot', 'Copilot', 'RP', { w: 1.25 }],
    ['ControlRight', 'Ctrl', 'RP', { w: 1.25 }],
  ]),
};

const navigation = [
  ...row(NAV_X, ROW_Y.fn, [
    ['PrintScreen', 'PrtSc', 'RI'],
    ['ScrollLock', 'ScrLk', 'RM'],
    ['Pause', 'Pause', 'RR'],
  ]),
  ...row(NAV_X, ROW_Y.number, [
    ['Insert', 'Ins', 'RI'],
    ['Home', 'Home', 'RM'],
    ['PageUp', 'PgUp', 'RR'],
  ]),
  ...row(NAV_X, ROW_Y.top, [
    ['Delete', 'Del', 'RI'],
    ['End', 'End', 'RM'],
    ['PageDown', 'PgDn', 'RR'],
  ]),
  key('ArrowUp', '↑', 'RM', NAV_X + 1, ROW_Y.bottom),
  ...row(NAV_X, ROW_Y.space, [
    ['ArrowLeft', '←', 'RI'],
    ['ArrowDown', '↓', 'RM'],
    ['ArrowRight', '→', 'RR'],
  ]),
];

/**
 * @param {string} digits three digits, left to right
 * @returns {[string, string, string, Partial<Key>][]} specs for `row`
 */
function padDigits(digits) {
  return [...digits].map((digit, i) => [`Numpad${digit}`, digit, ['RI', 'RM', 'RR'][i], { char: digit }]);
}

const numpad = [
  ...row(PAD_X, ROW_Y.number, [
    ['NumLock', 'Num', 'RI'],
    ['NumpadDivide', '/', 'RM', { char: '/' }],
    ['NumpadMultiply', '*', 'RR', { char: '*' }],
    ['NumpadSubtract', '-', 'RP', { char: '-' }],
  ]),
  ...row(PAD_X, ROW_Y.top, padDigits('789')),
  key('NumpadAdd', '+', 'RP', PAD_X + 3, ROW_Y.top, { h: 2, char: '+' }),
  ...row(PAD_X, ROW_Y.home, padDigits('456')),
  ...row(PAD_X, ROW_Y.bottom, padDigits('123')),
  key('NumpadEnter', 'Enter', 'RP', PAD_X + 3, ROW_Y.bottom, { h: 2, char: '\n' }),
  ...row(PAD_X, ROW_Y.space, [
    ['Numpad0', '0', 'T', { w: 2, char: '0' }],
    ['NumpadDecimal', '.', 'RR', { char: '.' }],
  ]),
];

/** @type {Record<Variant, Key[]>} */
const BOARDS = {
  standard: [...functionRow, ...mainBlock, ...rightModifiers.standard, ...navigation, ...numpad],
  copilot: [...functionRow, ...mainBlock, ...rightModifiers.copilot, ...navigation, ...numpad],
};

/** The standard 104-key board. */
export const KEYS = BOARDS.standard;

/**
 * @param {Variant} [variant] which keys sit right of the space bar
 * @returns {Key[]} the keys of that board
 */
export function getKeys(variant = 'standard') {
  return BOARDS[variant] ?? KEYS;
}

const FINGER_BY_CODE = new Map(
  [...BOARDS.standard, ...BOARDS.copilot].map(({ code, finger }) => [code, finger]),
);

/**
 * @param {string} code key code
 * @returns {Finger | null} the finger for the key, or null for a key that is not on the board
 */
export function fingerForCode(code) {
  return FINGER_BY_CODE.get(code) ?? null;
}

/**
 * @param {Key[]} keys keys to index
 * @returns {Map<string, { code: string, shift: string | null }>} stroke of each character
 */
function indexChars(keys) {
  const strokes = new Map();
  for (const { code, char, shiftChar, finger } of keys) {
    if (char !== null) strokes.set(char, { code, shift: null });
    if (shiftChar !== null) {
      const shift = FINGERS[finger].hand === 'left' ? 'ShiftRight' : 'ShiftLeft';
      strokes.set(shiftChar, { code, shift });
    }
  }
  return strokes;
}

const MAIN_STROKES = indexChars(mainBlock);
const NUMPAD_STROKES = indexChars(numpad);

/**
 * The keys that type a character, with the Shift of the opposite hand first when one is needed.
 * @param {string} char one character; `\n` is Enter
 * @param {{ numpad?: boolean }} [options] `numpad` prefers the numpad where it has the character
 * @returns {{ codes: string[] } | null} the key codes, or null when no single key types it
 */
export function strokeForChar(char, { numpad: preferNumpad = false } = {}) {
  const stroke = (preferNumpad && NUMPAD_STROKES.get(char)) || MAIN_STROKES.get(char);
  if (!stroke) return null;
  return { codes: stroke.shift ? [stroke.shift, stroke.code] : [stroke.code] };
}

/**
 * The finger to use when the usual one already holds another key of the chord.
 * @type {Partial<Record<Finger, Finger>>}
 */
const NEXT_FINGER = {
  'left-pinky': 'left-ring',
  'left-ring': 'left-middle',
  'left-middle': 'left-index',
  'right-pinky': 'right-ring',
  'right-ring': 'right-middle',
  'right-middle': 'right-index',
};

/**
 * The finger for one key of a shortcut. Keys are pressed in order, and a finger that holds an
 * earlier key is not free, so Ctrl+A takes the ring finger for A.
 * @param {string} code the key to look up
 * @param {string[]} codes the whole chord, held modifiers first
 * @returns {Finger | null} the finger, or null for a key that is not on the board
 */
export function fingerInChord(code, codes) {
  /** @type {Set<Finger>} */
  const busy = new Set();
  for (const current of codes.includes(code) ? codes : [...codes, code]) {
    const usual = fingerForCode(current);
    let finger = usual;
    while (finger && busy.has(finger)) finger = NEXT_FINGER[finger] ?? null;
    finger ??= usual;
    if (current === code) return finger;
    if (finger) busy.add(finger);
  }
  return null;
}
