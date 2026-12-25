import { describe, expect, it } from 'vitest';
import { CLEAR_TONE, MARKS, PLACEMENTS } from './guide-data.js';
import { compose } from './vietnamese/engine.js';
import { isComplete, isOnTrack } from './vietnamese/matcher.js';

// Every prefix must be accepted too, or a learner who follows the guide sees errors.
const isTypable = (keys, word, method) =>
  isComplete(keys, word, method) && [...keys].every((_, i) => isOnTrack(keys.slice(0, i + 1), word, method));

describe('the key sequences in the guide', () => {
  it.each(MARKS)('type $word', ({ word, vniKeys, telexKeys }) => {
    expect(isTypable(vniKeys, word, 'vni')).toBe(true);
    expect(isTypable(telexKeys, word, 'telex')).toBe(true);
  });

  it('clear a tone, and give a double letter', () => {
    expect(compose(CLEAR_TONE.vniKeys, 'vni')).toBe(CLEAR_TONE.word);
    expect(compose(CLEAR_TONE.telexKeys, 'telex')).toBe(CLEAR_TONE.word);
    expect(compose('aaa', 'telex')).toBe('aa');
  });

  it.each(PLACEMENTS)('type $word in $method either way', ({ word, method, inline, end }) => {
    expect(isTypable(inline, word, method)).toBe(true);
    expect(isTypable(end, word, method)).toBe(true);
  });
});
