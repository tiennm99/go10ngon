import { describe, expect, it } from 'vitest';
import { links, parseRoute } from './router.js';

describe('parseRoute', () => {
  it.each([
    ['', { view: 'home' }],
    ['#', { view: 'home' }],
    [links.home, { view: 'home' }],
    [links.lesson('home-row-g-h'), { view: 'lesson', id: 'home-row-g-h' }],
    [links.result, { view: 'result' }],
    [links.free, { view: 'free' }],
    [links.passage('qua-deo-ngang'), { view: 'passage', id: 'qua-deo-ngang' }],
    [links.custom, { view: 'custom' }],
    [links.guide, { view: 'guide', section: null }],
    [links.guideSection('dau'), { view: 'guide', section: 'dau' }],
    ['#/bai', { view: 'unknown' }],
    ['#/x/y/z', { view: 'unknown' }],
  ])('reads %s', (hash, route) => {
    expect(parseRoute(hash)).toEqual(route);
  });
});
