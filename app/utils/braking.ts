export type Surface = 'dry' | 'wet' | 'ice';

export interface BrakingInput {
  /** km/h */
  speed: number;
  surface: Surface;
  /** Metres to the obstacle. */
  distance: number;
  /** Seconds before the driver starts braking. */
  reaction: number;
}

export interface BrakingResult {
  reactionDistance: number;
  brakingDistance: number;
  total: number;
  /** km/h at the obstacle, 0 when the car stops in time. */
  impactSpeed: number;
}

/** Deceleration in m/s² for a passenger car with good tyres. */
export const DECELERATION: Record<Surface, number> = { dry: 7, wet: 4.5, ice: 1.2 };

const KMH_PER_MS = 3.6;

export function calculateBraking ({ speed, surface, distance, reaction }: BrakingInput): BrakingResult {
  const velocity = speed / KMH_PER_MS;
  const deceleration = DECELERATION[surface];
  const reactionDistance = velocity * reaction;
  const brakingDistance = velocity ** 2 / (2 * deceleration);
  const total = reactionDistance + brakingDistance;

  if (total <= distance) {
    return { reactionDistance, brakingDistance, total, impactSpeed: 0 };
  }

  const braked = Math.max(0, distance - reactionDistance);
  const impactSpeed = Math.sqrt(velocity ** 2 - 2 * deceleration * braked) * KMH_PER_MS;

  return { reactionDistance, brakingDistance, total, impactSpeed };
}
