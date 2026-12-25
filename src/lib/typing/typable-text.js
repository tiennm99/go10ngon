import { parseLetter } from '../vietnamese/engine.js';

/** Characters of pasted text that have a plain equivalent on the keyboard. */
const PLAIN_EQUIVALENTS = {
  '“': '"', '”': '"', '„': '"', '«': '"', '»': '"', '‘': "'", '’': "'", '‐': '-', '‑': '-',
  '–': '-', '—': '-', '−': '-', '…': '...', '•': '-', '\t': ' ',
  // Letters of other alphabets that look like Đ and đ, common in text converted from old encodings.
  '\u00d0': '\u0110', '\u00f0': '\u0111', '\u0189': '\u0110',
};

/** Marks, joiners and variation selectors show nothing on their own, so they are not reported. */
const INVISIBLE = /^[\p{M}\p{C}]$/u;

/** Longest part of a custom text, in characters, before it is split into the next exercise. */
const MAX_PART_LENGTH = 280;

/**
 * Replaces typographic characters with the ones on the keyboard and drops what no key can type, so
 * that any pasted text can be finished.
 * @param {string} text the original text
 * @returns {{ text: string, dropped: string[] }} text made only of typable characters, and each
 *   visible character that was left out
 */
export function toTypable(text) {
  const dropped = new Set();
  let result = '';
  for (const char of text.normalize('NFC').replace(/\r\n?/g, '\n')) {
    if (/^[\n -~]$/.test(char) || parseLetter(char)) result += char;
    else if (Object.hasOwn(PLAIN_EQUIVALENTS, char)) result += PLAIN_EQUIVALENTS[char];
    else if (/^\s$/.test(char)) result += ' ';
    else {
      const plain = char.normalize('NFD').replace(/[^ -~]/g, '');
      if (!plain && !INVISIBLE.test(char)) dropped.add(char);
      result += plain;
    }
  }
  return { text: result, dropped: [...dropped] };
}

/**
 * Cuts one line at spaces, preferring the end of a sentence.
 * @param {string} line text without line breaks
 * @returns {string[]} parts no longer than the limit, unless a single word is longer
 */
function splitLine(line) {
  const parts = [];
  let rest = line;
  while (rest.length > MAX_PART_LENGTH) {
    const head = rest.slice(0, MAX_PART_LENGTH + 1);
    const sentence = Math.max(...['. ', '! ', '? '].map((end) => head.lastIndexOf(end) + 1));
    const space = head.lastIndexOf(' ');
    const cut = sentence > MAX_PART_LENGTH / 3 ? sentence : space > 0 ? space : MAX_PART_LENGTH;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/**
 * Prepares the learner's own text: extra spaces and blank lines go, and a long text becomes several
 * parts of a comfortable length.
 * @param {string} text the pasted text
 * @returns {{ parts: string[], dropped: string[] }} the parts to type, and the characters left out
 */
export function prepareCustomText(text) {
  const { text: typable, dropped } = toTypable(text);
  const lines = typable.split('\n').map((line) => line.replace(/ +/g, ' ').trim());
  const parts = [];
  for (const piece of lines.filter(Boolean).flatMap(splitLine)) {
    const last = parts.at(-1);
    if (last && last.length + 1 + piece.length <= MAX_PART_LENGTH) parts[parts.length - 1] = `${last}\n${piece}`;
    else parts.push(piece);
  }
  return { parts, dropped };
}
