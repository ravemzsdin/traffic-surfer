import AsyncStorage from '@react-native-async-storage/async-storage';

export interface LeaderboardEntry {
  name: string;
  score: number;
  distance: number;
  date: string;
  isPlayer: boolean;
}

const STORAGE_KEY = 'traffic_surfer_leaderboard';

// Names for fake competitors
const FAKE_NAMES = [
  'Alex', 'Jordan', 'Sam', 'Riley', 'Casey',
  'Morgan', 'Quinn', 'Taylor', 'Jamie', 'Avery',
];

/**
 * Simple string hash for deterministic fake data.
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

/**
 * Generate fake competitor entries for a route.
 */
export function generateFakeCompetitors(
  routeName: string,
  playerScore: number = 0
): LeaderboardEntry[] {
  const hash = hashString(routeName);
  const entries: LeaderboardEntry[] = [];

  // Pre-seeded scores when player hasn't scored yet
  const preSeeded = [1000, 750, 500, 250, 100];

  // Scale factors when player has a score
  const scalars = [1.3, 1.15, 1.0, 0.85, 0.7];

  for (let i = 0; i < 5; i++) {
    const nameIdx = (hash + i * 7) % FAKE_NAMES.length;
    const score = playerScore > 0
      ? Math.max(100, Math.round(playerScore * scalars[i]))
      : preSeeded[i];

    entries.push({
      name: FAKE_NAMES[nameIdx],
      score,
      distance: Math.round(score * 0.3),
      date: new Date().toISOString().split('T')[0],
      isPlayer: false,
    });
  }

  return entries.sort((a, b) => b.score - a.score);
}

/**
 * Save a player's score to the leaderboard.
 */
export async function saveScore(
  routeName: string,
  score: number,
  distance: number
): Promise<void> {
  try {
    const existing = await getLeaderboard(routeName);
    existing.push({
      name: 'You',
      score,
      distance,
      date: new Date().toISOString().split('T')[0],
      isPlayer: true,
    });

    // Keep top 10 only
    existing.sort((a, b) => b.score - a.score);
    const top10 = existing.slice(0, 10);

    const allData = await getAllLeaderboards();
    allData[routeName] = top10;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(allData));
  } catch (error) {
    console.error('Failed to save score:', error);
  }
}

/**
 * Get leaderboard for a specific route.
 */
export async function getLeaderboard(routeName: string): Promise<LeaderboardEntry[]> {
  try {
    const allData = await getAllLeaderboards();
    return allData[routeName] || [];
  } catch {
    return [];
  }
}

/**
 * Get all leaderboards.
 */
async function getAllLeaderboards(): Promise<Record<string, LeaderboardEntry[]>> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

/**
 * Get combined leaderboard with fake competitors.
 */
export async function getFullLeaderboard(
  routeName: string,
  playerScore: number = 0
): Promise<LeaderboardEntry[]> {
  const saved = await getLeaderboard(routeName);
  const fakes = generateFakeCompetitors(routeName, playerScore);

  // Merge: use saved player scores + fakes
  const playerEntries = saved.filter((e) => e.isPlayer);
  const allEntries = [...playerEntries, ...fakes];

  return allEntries.sort((a, b) => b.score - a.score).slice(0, 10);
}
