import { describe, expect, it } from 'vitest';
import { compose, parseLetter } from './engine.js';
import { PLAIN_WORDS, TRICKY_WORDS } from './syllables.fixture.js';

/** Old placement of the words that the list also holds in the new placement. */
const OLD_PLACEMENT = { hoà: 'hòa', HOÀ: 'HÒA', thuỷ: 'thủy' };

describe('compose', () => {
  it.each(TRICKY_WORDS)('gives %s for %s and %s', (word, vni, telex) => {
    const expected = OLD_PLACEMENT[word] ?? word;
    expect(compose(vni, 'vni')).toBe(expected);
    expect(compose(telex, 'telex')).toBe(expected);
  });

  it.each(PLAIN_WORDS)('gives %s for the Telex keys %s', (word, telex) => {
    expect(compose(telex, 'telex')).toBe(word);
    expect(compose(word, 'vni')).toBe(word);
  });

  it.each([
    ['vni', 'd9u7o72ng', 'đường'],
    ['vni', 'duo72ng9', 'đường'],
    ['vni', '1', '1'],
    ['vni', '123', '123'],
    ['vni', 'b1', 'b1'],
    ['vni', 'thuo7', 'thuơ'],
    ['vni', 'thuo7ng', 'thương'],
    ['vni', 'gi2a', 'già'],
    ['vni', 'qu1y', 'quý'],
    ['vni', 'hoa2n', 'hoàn'],
    ['vni', 'duong67', 'dương'],
    ['vni', 'duong76', 'duông'],
    ['vni', 'an68', 'ăn'],
    ['vni', 'hoa6', 'hoa6'],
    ['telex', 'dduwowngf', 'đường'],
    ['telex', 'duongdwf', 'đường'],
    ['telex', 'trwowngf', 'trường'],
    ['telex', 'mosooc', 'moóc'],
    ['telex', 'tana', 'tân'],
    ['telex', 'DdAf', 'ĐÀ'],
    ['telex', 'nhw', 'như'],
    ['telex', 'W', 'Ư'],
    ['telex', 'giwx', 'giữ'],
    ['telex', 'giwax', 'giữa'],
    ['telex', 'giwowngf', 'giường'],
    ['telex', 'GIWX', 'GIỮ'],
    ['telex', 'chiw', 'chiw'],
  ])('with %s turns %s into %s', (method, raw, text) => {
    expect(compose(raw, method)).toBe(text);
  });

  it.each([
    ['vni', 'a11', 'a1'],
    ['vni', 'a66', 'a6'],
    ['vni', 'a88', 'a8'],
    ['vni', 'd99', 'd9'],
    ['vni', 'uo77', 'uo7'],
    ['vni', 'duong77', 'duong7'],
    ['vni', 'a111', 'a11'],
    ['telex', 'aaa', 'aa'],
    ['telex', 'ass', 'as'],
    ['telex', 'ddd', 'dd'],
    ['telex', 'aww', 'aw'],
    ['telex', 'ww', 'w'],
    ['telex', 'giww', 'giw'],
  ])('with %s undoes a repeated mark in %s', (method, raw, text) => {
    expect(compose(raw, method)).toBe(text);
  });

  it('replaces and clears the tone', () => {
    expect(compose('ma12', 'vni')).toBe('mà');
    expect(compose('ma10', 'vni')).toBe('ma');
    expect(compose('ma0', 'vni')).toBe('ma0');
    expect(compose('masf', 'telex')).toBe('mà');
    expect(compose('masz', 'telex')).toBe('ma');
    expect(compose('maz', 'telex')).toBe('maz');
  });

  it('returns NFC text, and nothing for nothing', () => {
    expect(compose('nguye64n', 'vni')).toBe('nguyễn'.normalize('NFC'));
    expect(compose('', 'vni')).toBe('');
  });
});

describe('parseLetter', () => {
  it('reads marks, tone and case', () => {
    expect(parseLetter('Ộ')).toEqual({ letter: { base: 'o', mark: '6', upper: true }, tone: 5 });
    expect(parseLetter('đ')).toEqual({ letter: { base: 'd', mark: '9', upper: false }, tone: 0 });
  });

  it.each(['ñ', 'ü', 'ç', '1', ' ', '€', 'ĕ'])('rejects %s', (char) => {
    expect(parseLetter(char)).toBeNull();
  });
});
