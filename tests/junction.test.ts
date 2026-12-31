import { describe, expect, it } from 'vitest';
import type { JunctionCar, JunctionLevel } from '~/utils/junction';

const fromSouth: JunctionCar = { arm: 0, direction: 'straight', color: 'red' };
const fromEast: JunctionCar = { arm: 1, direction: 'straight', color: 'blue' };

describe('yieldReason', () => {
  it('lets the car on the right go first on equal roads', () => {
    expect(yieldReason(fromSouth, fromEast, null)).toBe('синяя приближается к ней справа');
    expect(yieldReason(fromEast, fromSouth, null)).toBeNull();
  });

  it('puts the main road above the right-hand rule', () => {
    expect(yieldReason(fromSouth, fromEast, [0, 2])).toBeNull();
    expect(yieldReason(fromEast, fromSouth, [0, 2])).toBe('красная едет по главной дороге');
  });

  it('makes a left turn wait for oncoming traffic', () => {
    const turning: JunctionCar = { ...fromSouth, direction: 'left' };
    const oncoming: JunctionCar = { arm: 2, direction: 'straight', color: 'white' };

    expect(yieldReason(turning, oncoming, null)).toBe('красная поворачивает налево, а белая едет навстречу');
    expect(yieldReason(oncoming, turning, null)).toBeNull();
  });

  it('ignores cars whose paths never meet', () => {
    expect(yieldReason({ ...fromSouth, direction: 'right' }, { ...fromEast, direction: 'right' }, null)).toBeNull();
  });
});

describe('createJunction', () => {
  it.each<[JunctionLevel, number]>([
    ['equal', 2], ['equal', 3], ['main-straight', 2], ['main-straight', 4], ['main-turns', 2], ['main-turns', 4]
  ])('always gives a solvable %s junction with %i cars and one car to start', (level, count) => {
    for (let round = 0; round < 30; round++) {
      const { main, cars } = createJunction(level, count);
      let left = cars;

      expect(cars).toHaveLength(count);
      expect(freeCars(left, main)).toHaveLength(1);

      while (left.length) {
        const free = freeCars(left, main);

        expect(free.length).toBeGreaterThan(0);
        left = left.filter(car => !free.includes(car));
      }
    }
  });
});
