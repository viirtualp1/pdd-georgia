import { describe, expect, it } from 'vitest';

describe('remember', () => {
  it.each([
    ['first correct answer', undefined, true, { level: 1, due: 101 }],
    ['second correct answer', { level: 1, due: 100 }, true, { level: 2, due: 103 }],
    ['highest level', { level: 5, due: 100 }, true, { level: 5, due: 130 }],
    ['mistake', { level: 4, due: 100 }, false, { level: 0, due: 100 }]
  ])('schedules the question after the %s', (_, previous, correct, expected) => {
    expect(remember(previous, correct, 100)).toEqual(expected);
  });
});
