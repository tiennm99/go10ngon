import { chords, lesson, raw } from './exercises.js';

/**
 * @typedef {import('./exercises.js').Chord} Chord
 * @typedef {import('./exercises.js').LessonGroup} LessonGroup
 */

// Ctrl+W, Ctrl+T, Ctrl+N, Windows, Fn and Copilot have no drill: the browser or the system takes them first.

/** @type {Chord} */
const ENTER = { codes: ['Enter'], label: 'Enter', hint: 'Ngón út phải vươn sang gõ Enter, rồi trở về phím chấm phẩy.' };
/** @type {Chord} */
const BACKSPACE = {
  codes: ['Backspace'],
  label: 'Backspace',
  hint: 'Ngón út phải vươn lên góc trên bên phải để gõ Backspace, ngón trỏ phải giữ gần J.',
};
/** @type {Chord} */
const TAB = { codes: ['Tab'], label: 'Tab', hint: 'Ngón út trái vươn sang trái, lên hàng trên để gõ Tab.' };
/** @type {Chord} */
const SHIFT_ENTER = {
  codes: ['ShiftLeft', 'Enter'],
  label: 'Shift+Enter',
  hint: 'Ngón út trái giữ Shift trái, ngón út phải gõ Enter.',
};
/** @type {Chord} */
const COPY = {
  codes: ['ControlLeft', 'KeyC'],
  label: 'Ctrl+C',
  hint: 'Sao chép: ngón út trái giữ Ctrl trái, ngón giữa trái gõ C.',
};
/** @type {Chord} */
const PASTE = {
  codes: ['ControlLeft', 'KeyV'],
  label: 'Ctrl+V',
  hint: 'Dán: ngón út trái giữ Ctrl trái, ngón trỏ trái gõ V.',
};
/** @type {Chord} */
const CUT = {
  codes: ['ControlLeft', 'KeyX'],
  label: 'Ctrl+X',
  hint: 'Cắt: ngón út trái giữ Ctrl trái, ngón áp út trái gõ X.',
};
/** @type {Chord} */
const UNDO = {
  codes: ['ControlLeft', 'KeyZ'],
  label: 'Ctrl+Z',
  hint: 'Hoàn tác: ngón út trái giữ Ctrl trái, ngón áp út trái gõ Z.',
};
/** @type {Chord} */
const SELECT_ALL = {
  codes: ['ControlLeft', 'KeyA'],
  label: 'Ctrl+A',
  hint: 'Chọn tất cả: ngón út trái giữ Ctrl trái, ngón áp út trái gõ A.',
};
/** @type {Chord} */
const DELETE_WORD = {
  codes: ['ControlLeft', 'Backspace'],
  label: 'Ctrl+Backspace',
  hint: 'Xóa cả từ: ngón út trái giữ Ctrl trái, ngón út phải gõ Backspace.',
};

/**
 * @param {Chord[]} sequence Chords in order.
 * @param {number} times How many times to run through them.
 * @returns {Chord[]} The repeated sequence.
 */
const repeat = (sequence, times) => Array.from({ length: times }, () => sequence).flat();

/** @type {LessonGroup} */
export const specialKeysGroup = {
  id: 'special-keys',
  title: 'Phím đặc biệt và phím tắt',
  description: 'Enter, Backspace, Tab và các phím tắt soạn thảo.',
  lessons: [
    lesson({
      id: 'special-keys-enter-backspace-tab',
      title: 'Enter, Backspace, Tab',
      intro:
        'Ba phím này đều do ngón út gõ: Enter và Backspace bằng út phải, Tab bằng út trái. Bàn tay có thể xoay nhẹ khi vươn tới Backspace, nhưng hãy trở về hàng cơ sở ngay sau đó.',
      exercises: [
        chords(repeat([ENTER, ENTER, BACKSPACE, BACKSPACE], 6)),
        chords(repeat([TAB, ENTER, TAB, BACKSPACE], 6)),
        chords(repeat([SHIFT_ENTER, ENTER, SHIFT_ENTER, BACKSPACE, TAB], 5)),
      ],
    }),
    lesson({
      id: 'special-keys-copy-cut-paste',
      title: 'Sao chép, cắt, dán',
      intro:
        'Ngón út trái giữ Ctrl trái, các ngón còn lại của tay trái gõ X, C và V. Giữ Ctrl trước, gõ chữ, rồi thả cả hai.',
      exercises: [
        chords(repeat([COPY, PASTE], 10)),
        chords(repeat([CUT, PASTE], 10)),
        chords(repeat([COPY, PASTE, CUT, PASTE, PASTE], 5)),
      ],
    }),
    lesson({
      id: 'special-keys-select-undo-delete',
      title: 'Chọn hết, hoàn tác, xóa từ',
      intro:
        'Ngón út trái đang giữ Ctrl nên A và Z do ngón áp út trái gõ thay. Ctrl+Backspace xóa cả từ đứng trước con trỏ, nhanh hơn nhiều so với xóa từng chữ.',
      exercises: [
        chords(repeat([SELECT_ALL, UNDO], 10)),
        chords(repeat([DELETE_WORD, UNDO, DELETE_WORD, BACKSPACE], 6)),
        chords(repeat([SELECT_ALL, COPY, PASTE, UNDO, SELECT_ALL, CUT, PASTE, DELETE_WORD], 3)),
      ],
    }),
  ],
};

/** @type {LessonGroup} */
export const numpadGroup = {
  id: 'numpad',
  title: 'Bàn phím số',
  description: 'Cụm phím số bên phải, gõ bằng một tay phải.',
  lessons: [
    lesson({
      id: 'numpad-digits',
      title: 'Các chữ số',
      intro:
        'Bật Num Lock, đặt ngón trỏ, ngón giữa và ngón áp út phải lên 4, 5 và 6; phím 5 có gờ nổi. Mỗi ngón lo một cột, ngón cái gõ số 0 và ngón út gõ Enter ở cuối mỗi dòng.',
      numpad: true,
      newKeys: [...'4567891230', '\n'],
      exercises: [
        raw('456\n654\n445\n566\n464\n555\n646\n545\n456\n654\n564\n465\n'),
        raw('789\n987\n471\n582\n693\n123\n321\n147\n258\n369\n741\n852\n963\n159\n753\n'),
        raw('100\n205\n340\n4050\n7080\n9001\n1975\n2468\n1357\n8640\n5072\n3090\n'),
      ],
    }),
    lesson({
      id: 'numpad-operators',
      title: 'Phép tính và số thập phân',
      intro:
        'Ngón áp út gõ dấu chấm, ngón út gõ dấu cộng, dấu trừ và Enter. Dấu chia do ngón giữa gõ và dấu nhân do ngón áp út gõ, đúng theo cột của chúng.',
      numpad: true,
      newKeys: [...'.+-*/'],
      exercises: [
        raw('1.5\n2.75\n30.25\n4.08\n96.4\n150.5\n0.75\n8.125\n47.9\n630.05\n'),
        raw('12+34\n56+78\n90-45\n81-27\n105+250\n640-320\n7+8+9\n100-25-5\n'),
        raw('6*7\n84/4\n12*15\n225/9\n3.5*2\n48/6+10\n9*9-1\n1000/8\n'),
      ],
    }),
  ],
};
