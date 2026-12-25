import { describe, expect, it } from 'vitest';
import { getGroups } from './lessons/index.js';
import { links } from './router.js';
import { customRun, lessonRun, passageRun } from './run.js';

describe('lessonRun', () => {
  it('leads from each lesson to the next one, then to free practice', () => {
    const lessons = getGroups('vni').flatMap((group) => group.lessons);
    lessons.forEach(({ id }, i) => {
      const next = lessons[i + 1];
      expect(lessonRun(id, 'vni').next.href).toBe(next ? links.lesson(next.id) : links.free);
    });
  });

  it('uses the method a lesson was written for, whatever the settings say', () => {
    expect(lessonRun('telex-marks-s-f', 'vni').method).toBe('telex');
    expect(lessonRun('home-row-g-h', 'telex').method).toBe('telex');
  });

  it('knows no made-up lesson', () => {
    expect(lessonRun('nope', 'vni')).toBeNull();
    expect(passageRun('nope', 'vni')).toBeNull();
  });
});

describe('customRun', () => {
  it('has nothing to type in an empty text', () => {
    expect(customRun(' \n😀', 'vni')).toBeNull();
  });

  it('makes one exercise per part', () => {
    expect(customRun('Xin chào', 'telex').exercises).toEqual([{ kind: 'text', text: 'Xin chào' }]);
  });
});
