import { describe, expect, it } from 'vitest';

describe('calculateBraking', () => {
  it('stops at 60 km/h on a dry road within 37 metres', () => {
    const result = calculateBraking({ speed: 60, surface: 'dry', distance: 40, reaction: 1 });

    expect(result.total).toBeCloseTo(36.5, 1);
    expect(result.impactSpeed).toBe(0);
  });

  it('hits the obstacle at full speed when it is closer than the reaction distance', () => {
    expect(calculateBraking({ speed: 72, surface: 'dry', distance: 15, reaction: 1 }).impactSpeed).toBeCloseTo(72);
  });

  it('hits the obstacle slower after some braking', () => {
    // 20 m/s, 20 m of reaction, then 10 m at 7 m/s²: √(400 − 140) = 16.12 m/s
    expect(calculateBraking({ speed: 72, surface: 'dry', distance: 30, reaction: 1 }).impactSpeed).toBeCloseTo(58.05, 1);
  });
});
