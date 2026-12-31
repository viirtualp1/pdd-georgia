export interface Memory {
  /** 0 after a mistake, then one step up for every correct answer. */
  level: number;
  /** Local day number on which the question comes back. */
  due: number;
}

export const REVIEW_INTERVALS = [0, 1, 3, 7, 16, 30];

const MS_PER_DAY = 86_400_000;
const MS_PER_MINUTE = 60_000;

export function toDayNumber (date: Date) {
  return Math.floor((date.getTime() - date.getTimezoneOffset() * MS_PER_MINUTE) / MS_PER_DAY);
}

export function remember (previous: Memory | undefined, correct: boolean, today: number): Memory {
  const level = correct ? Math.min(REVIEW_INTERVALS.length - 1, (previous?.level ?? 0) + 1) : 0;

  return { level, due: today + REVIEW_INTERVALS[level]! };
}

export function isDue (memory: Memory, today: number) {
  return memory.due <= today;
}
