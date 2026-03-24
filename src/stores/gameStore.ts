import { create } from 'zustand';

export type GameState = 'MENU' | 'LOADING' | 'PLAYING' | 'GAME_OVER';
export type TrafficLevel = 'green' | 'yellow' | 'red';
export type PowerUpType = 'speed' | 'shield' | 'magnet' | 'multiplier';

interface ActivePowerUp {
  type: PowerUpType;
  expiresAt: number;
}

interface GameStore {
  // Game state
  state: GameState;
  setState: (state: GameState) => void;

  // Score
  score: number;
  highScore: number;
  combo: number;
  multiplier: number;
  addScore: (points: number) => void;
  incrementCombo: () => void;
  resetCombo: () => void;

  // Lives
  lives: number;
  maxLives: number;
  loseLife: () => void;

  // Speed
  speed: number;
  baseSpeed: number;
  setSpeed: (speed: number) => void;

  // Character
  currentLane: number; // -1, 0, 1
  isJumping: boolean;
  isSliding: boolean;
  isInvincible: boolean;
  setLane: (lane: number) => void;
  setJumping: (jumping: boolean) => void;
  setSliding: (sliding: boolean) => void;
  setInvincible: (invincible: boolean) => void;

  // Traffic
  trafficLevel: TrafficLevel;
  setTrafficLevel: (level: TrafficLevel) => void;

  // Street info
  streetName: string;
  setStreetName: (name: string) => void;

  // Distance
  distance: number;
  addDistance: (d: number) => void;

  // Power-ups
  activePowerUps: ActivePowerUp[];
  activatePowerUp: (type: PowerUpType) => void;
  clearExpiredPowerUps: () => void;
  hasPowerUp: (type: PowerUpType) => boolean;

  // Reset
  resetGame: () => void;
}

const INITIAL_STATE = {
  state: 'MENU' as GameState,
  score: 0,
  highScore: 0,
  combo: 0,
  multiplier: 1,
  lives: 3,
  maxLives: 3,
  speed: 8,
  baseSpeed: 8,
  currentLane: 0,
  isJumping: false,
  isSliding: false,
  isInvincible: false,
  trafficLevel: 'green' as TrafficLevel,
  streetName: '',
  distance: 0,
  activePowerUps: [] as ActivePowerUp[],
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...INITIAL_STATE,

  setState: (state) => set({ state }),

  addScore: (points) => {
    const { multiplier, hasPowerUp } = get();
    const mult = hasPowerUp('multiplier') ? multiplier * 3 : multiplier;
    set((s) => ({
      score: s.score + Math.round(points * mult),
      highScore: Math.max(s.highScore, s.score + Math.round(points * mult)),
    }));
  },

  incrementCombo: () =>
    set((s) => ({
      combo: s.combo + 1,
      multiplier: Math.min(1 + Math.floor((s.combo + 1) / 5), 5),
    })),

  resetCombo: () => set({ combo: 0, multiplier: 1 }),

  loseLife: () => {
    const { lives } = get();
    if (lives <= 1) {
      set({ lives: 0, state: 'GAME_OVER' });
    } else {
      set({ lives: lives - 1, isInvincible: true });
      setTimeout(() => set({ isInvincible: false }), 2000);
    }
  },

  setSpeed: (speed) => set({ speed }),
  setLane: (lane) => set({ currentLane: Math.max(-1, Math.min(1, lane)) }),
  setJumping: (jumping) => set({ isJumping: jumping }),
  setSliding: (sliding) => set({ isSliding: sliding }),
  setInvincible: (invincible) => set({ isInvincible: invincible }),
  setTrafficLevel: (level) => set({ trafficLevel: level }),
  setStreetName: (name) => set({ streetName: name }),
  addDistance: (d) => set((s) => ({ distance: s.distance + d })),

  activatePowerUp: (type) => {
    const durations: Record<PowerUpType, number> = {
      speed: 5000,
      shield: 5000,
      magnet: 10000,
      multiplier: 8000,
    };
    const expiresAt = Date.now() + durations[type];
    set((s) => ({
      activePowerUps: [
        ...s.activePowerUps.filter((p) => p.type !== type),
        { type, expiresAt },
      ],
    }));
    if (type === 'speed') {
      set((s) => ({ speed: s.baseSpeed * 2 }));
      setTimeout(() => set((s) => ({ speed: s.baseSpeed })), durations[type]);
    }
  },

  clearExpiredPowerUps: () => {
    const now = Date.now();
    set((s) => ({
      activePowerUps: s.activePowerUps.filter((p) => p.expiresAt > now),
    }));
  },

  hasPowerUp: (type) => {
    const { activePowerUps } = get();
    return activePowerUps.some((p) => p.type === type && p.expiresAt > Date.now());
  },

  resetGame: () =>
    set({
      ...INITIAL_STATE,
      state: 'LOADING',
      highScore: get().highScore,
    }),
}));
