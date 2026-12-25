import { describe, expect, it } from 'vitest';
import { prepareCustomText, toTypable } from './typable-text.js';

describe('toTypable', () => {
  it('composes decomposed Vietnamese and keeps it', () => {
    expect(toTypable('đường tiếng'.normalize('NFD'))).toEqual({ text: 'đường tiếng', dropped: [] });
  });

  it('turns typographic characters into plain ones', () => {
    expect(toTypable('“Ừ” – ‘nhé’…').text).toBe('"Ừ" - \'nhé\'...');
  });

  it('reads the look-alikes of Đ and đ as the Vietnamese letters', () => {
    const typable = toTypable('\u00d0\u00e0 N\u1eb5ng, \u0189i, \u00f0i');
    expect(typable).toEqual({ text: '\u0110\u00e0 N\u1eb5ng, \u0110i, \u0111i', dropped: [] });
  });

  it('strips foreign accents', () => {
    expect(toTypable('Zürich').text).toBe('Zurich');
  });

  it('reports each character that no key types once, without invisible parts', () => {
    expect(toTypable('vui 😀😀 ❤️ 你')).toEqual({ text: 'vui   ', dropped: ['😀', '❤', '你'] });
  });
});

describe('prepareCustomText', () => {
  it('removes blank lines and extra spaces', () => {
    expect(prepareCustomText('  Một   hai \n\n\n ba ').parts).toEqual(['Một hai\nba']);
  });

  it('gives no parts when nothing can be typed', () => {
    expect(prepareCustomText(' 😀 \n')).toEqual({ parts: [], dropped: ['😀'] });
  });

  it('splits a long text at sentence ends without losing a word', () => {
    const text = 'Hôm nay trời đẹp. Chúng tôi đi học. '.repeat(30).trim();
    const { parts } = prepareCustomText(text);
    expect(parts.length).toBeGreaterThan(2);
    expect(parts.join(' ')).toBe(text);
    for (const part of parts) {
      expect(part.length).toBeLessThanOrEqual(280);
      expect(part).toMatch(/\.$/);
    }
  });

  it('splits a run without spaces', () => {
    const { parts } = prepareCustomText('a'.repeat(700));
    expect(parts.map((part) => part.length)).toEqual([280, 280, 140]);
  });
});
