export type Direction = 'straight' | 'right' | 'left';
export type CarColor = 'red' | 'blue' | 'yellow' | 'white';
export type JunctionLevel = 'equal' | 'main-straight' | 'main-turns';
export type Point = [x: number, y: number];

export interface JunctionCar {
  /** Side the car comes from: 0 south, 1 east, 2 north, 3 west. */
  arm: number;
  direction: Direction;
  color: CarColor;
}

export interface Junction {
  /** Arms of the main road, or null when the roads are equal. */
  main: number[] | null;
  cars: JunctionCar[];
}

export const CAR_NAMES: Record<CarColor, string> = {
  red: 'красная',
  blue: 'синяя',
  yellow: 'жёлтая',
  white: 'белая'
};

const LANE = 17;
const EDGE = 90;
const CONFLICT_DISTANCE = 15;
const MAX_ATTEMPTS = 4000;
const DIRECTIONS: Direction[] = ['straight', 'right', 'left'];
const MAIN_ROADS: Record<JunctionLevel, (number[] | null)[]> = {
  'equal': [null],
  'main-straight': [[0, 2], [1, 3]],
  'main-turns': [[0, 1], [1, 2], [2, 3], [0, 3]]
};
const FALLBACK: Junction = {
  main: null,
  cars: [
    { arm: 0, direction: 'straight', color: 'red' },
    { arm: 1, direction: 'straight', color: 'blue' }
  ]
};

export function rotateToArm ([x, y]: Point, arm: number): Point {
  let point: Point = [x, y];

  for (let i = 0; i < arm; i++) {
    point = [point[1], -point[0]];
  }

  return point;
}

export function line (from: Point, to: Point, steps: number) {
  return Array.from({ length: steps + 1 }, (_, i): Point => [
    from[0] + (to[0] - from[0]) * i / steps,
    from[1] + (to[1] - from[1]) * i / steps
  ]);
}

export function curve (from: Point, control: Point, to: Point, steps: number) {
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    const t = i / steps;
    const u = 1 - t;

    return [
      u * u * from[0] + 2 * u * t * control[0] + t * t * to[0],
      u * u * from[1] + 2 * u * t * control[1] + t * t * to[1]
    ];
  });
}

/** The part of the route that lies inside the junction, in the car's own arm. */
function crossingPath (direction: Direction) {
  if (direction === 'straight') {
    return line([LANE, 52], [LANE, -EDGE], 30);
  }

  if (direction === 'right') {
    return [
      ...curve([LANE, 46], [LANE, LANE], [46, LANE], 14),
      ...line([46, LANE], [EDGE, LANE], 10)
    ];
  }

  return [
    ...line([LANE, 52], [LANE, 22], 6),
    ...curve([LANE, 22], [LANE, -LANE], [-22, -LANE], 14),
    ...line([-22, -LANE], [-EDGE, -LANE], 12)
  ];
}

function pathsCross (a: JunctionCar, b: JunctionCar) {
  const pathA = crossingPath(a.direction).map(point => rotateToArm(point, a.arm));
  const pathB = crossingPath(b.direction).map(point => rotateToArm(point, b.arm));

  return pathA.some(p => pathB.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < CONFLICT_DISTANCE));
}

/** Why `car` has to let `other` go first, or null when it doesn't. */
export function yieldReason (car: JunctionCar, other: JunctionCar, main: number[] | null) {
  if (car.arm === other.arm || !pathsCross(car, other)) {
    return null;
  }

  const carOnMain = !main || main.includes(car.arm);
  const otherOnMain = !main || main.includes(other.arm);
  const otherName = CAR_NAMES[other.color];

  if (carOnMain !== otherOnMain) {
    return carOnMain ? null : `${otherName} едет по главной дороге`;
  }

  if (other.arm === (car.arm + 1) % 4) {
    return `${otherName} приближается к ней справа`;
  }

  if (other.arm === (car.arm + 2) % 4 && car.direction === 'left' && other.direction !== 'left') {
    return `${CAR_NAMES[car.color]} поворачивает налево, а ${otherName} едет навстречу`;
  }

  return null;
}

/** Cars nobody holds back right now. */
export function freeCars (cars: JunctionCar[], main: number[] | null) {
  return cars.filter(car => !cars.some(other => other !== car && yieldReason(car, other, main)));
}

/** Number of steps when exactly one car may start and the order is never arbitrary, otherwise null. */
function countSteps ({ main, cars }: Junction) {
  let left = cars;
  let steps = 0;

  while (left.length > 0) {
    const free = freeCars(left, main);

    if (free.length === 0 || (steps === 0 && free.length > 1) || (left.length > 1 && free.length === left.length)) {
      return null;
    }

    left = left.filter(car => !free.includes(car));
    steps++;
  }

  return steps;
}

function usesMainRoad ({ main, cars }: Junction, level: JunctionLevel) {
  if (!main) {
    return true;
  }

  const onMain = cars.filter(car => main.includes(car.arm)).length;

  return level === 'main-turns' ? onMain > 1 : onMain > 0 && onMain < cars.length;
}

export function createJunction (level: JunctionLevel, carCount: number, random = Math.random): Junction {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const colors = shuffle<CarColor>(['red', 'blue', 'yellow', 'white'], random);
    const junction: Junction = {
      main: pickRandom(MAIN_ROADS[level], random),
      cars: shuffle([0, 1, 2, 3], random).slice(0, carCount).map((arm, i) => ({
        arm,
        direction: pickRandom(DIRECTIONS, random),
        color: colors[i]!
      }))
    };
    const steps = countSteps(junction);

    if (steps !== null && steps >= Math.min(carCount, 3) && usesMainRoad(junction, level)) {
      return junction;
    }
  }

  return FALLBACK;
}
