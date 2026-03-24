import { TrafficLevel } from '../stores/gameStore';

export interface ObstacleConfig {
  /** Distance between obstacles in meters */
  spacing: number;
  /** Probability of a multi-lane block (0-1) */
  multiLaneBlockChance: number;
  /** Max lanes blocked at once (1-2) */
  maxLanesBlocked: number;
  /** Coin spawn frequency multiplier */
  coinMultiplier: number;
  /** Types of obstacles that can spawn */
  obstacleTypes: ObstacleType[];
}

export type ObstacleType = 'car' | 'cone' | 'barrier' | 'truck';

const TRAFFIC_CONFIGS: Record<TrafficLevel, ObstacleConfig> = {
  green: {
    spacing: 50,
    multiLaneBlockChance: 0,
    maxLanesBlocked: 1,
    coinMultiplier: 2,
    obstacleTypes: ['cone'],
  },
  yellow: {
    spacing: 25,
    multiLaneBlockChance: 0.2,
    maxLanesBlocked: 1,
    coinMultiplier: 1,
    obstacleTypes: ['car', 'cone', 'barrier'],
  },
  red: {
    spacing: 10,
    multiLaneBlockChance: 0.5,
    maxLanesBlocked: 2,
    coinMultiplier: 0.5,
    obstacleTypes: ['car', 'cone', 'barrier', 'truck'],
  },
};

/**
 * Get obstacle configuration based on traffic level.
 */
export function getObstacleConfig(level: TrafficLevel): ObstacleConfig {
  return TRAFFIC_CONFIGS[level];
}

/**
 * Generate obstacle placements for a road segment.
 * Returns positions (distance along road) and lane assignments.
 */
export function generateObstaclePlacements(
  roadLength: number,
  config: ObstacleConfig,
  seed: number = 0
): ObstaclePlacement[] {
  const placements: ObstaclePlacement[] = [];
  let distance = Math.max(config.spacing * 3, 40); // Safe zone: no obstacles for first 40m+

  // Simple seeded random
  let rng = seed || Date.now();
  const random = () => {
    rng = (rng * 16807 + 0) % 2147483647;
    return (rng & 0x7fffffff) / 2147483647;
  };

  while (distance < roadLength - 20) {
    // Determine lane(s) for this obstacle
    const lanes: number[] = [];
    const primaryLane = Math.floor(random() * 3) - 1; // -1, 0, 1
    lanes.push(primaryLane);

    // Maybe block additional lane
    if (random() < config.multiLaneBlockChance) {
      const secondLane = primaryLane === 0
        ? (random() < 0.5 ? -1 : 1)
        : (primaryLane === -1 ? 0 : 0);
      if (!lanes.includes(secondLane)) {
        lanes.push(secondLane);
      }
    }

    // Pick obstacle type
    const typeIdx = Math.floor(random() * config.obstacleTypes.length);
    const type = config.obstacleTypes[typeIdx];

    placements.push({
      distance,
      lanes,
      type,
    });

    // Add some randomness to spacing
    distance += config.spacing * (0.7 + random() * 0.6);
  }

  return placements;
}

export interface ObstaclePlacement {
  distance: number;
  lanes: number[];
  type: ObstacleType;
}

/**
 * Generate coin placements along the road.
 */
export function generateCoinPlacements(
  roadLength: number,
  config: ObstacleConfig,
  obstaclePlacements: ObstaclePlacement[],
  seed: number = 0
): CoinPlacement[] {
  const coins: CoinPlacement[] = [];
  const coinSpacing = 15 / config.coinMultiplier;

  let rng = (seed + 999) || Date.now();
  const random = () => {
    rng = (rng * 16807 + 0) % 2147483647;
    return (rng & 0x7fffffff) / 2147483647;
  };

  let distance = 10;
  while (distance < roadLength - 10) {
    // Don't place coins too close to obstacles
    const nearObstacle = obstaclePlacements.some(
      (o) => Math.abs(o.distance - distance) < 5
    );

    if (!nearObstacle) {
      const lane = Math.floor(random() * 3) - 1;
      coins.push({ distance, lane });
    }

    distance += coinSpacing * (0.8 + random() * 0.4);
  }

  return coins;
}

export interface CoinPlacement {
  distance: number;
  lane: number;
}
