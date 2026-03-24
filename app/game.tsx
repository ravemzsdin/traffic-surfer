import React, { useEffect, useState, useCallback, useRef } from 'react';
import { View, StyleSheet, Dimensions, ActivityIndicator, Text } from 'react-native';
import { Canvas, useFrame, useThree } from '@react-three/fiber/native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import * as THREE from 'three';

import { useGameStore } from '../src/stores/gameStore';
import { getPlayerLocation } from '../src/services/LocationService';
import { fetchRoadGeometry } from '../src/services/OSMService';
import { fetchTrafficFlow } from '../src/services/TrafficService';
import {
  roadToLocalCoords,
  selectBestRoad,
  ParsedRoad,
  RoadSegment,
} from '../src/utils/roadParser';
import { generateTrack, getPositionOnTrack, TrackData } from '../src/game/TrackGenerator';
import {
  getObstacleConfig,
  generateObstaclePlacements,
  generateCoinPlacements,
  ObstaclePlacement,
  CoinPlacement,
} from '../src/utils/trafficMapper';

import { Road } from '../src/models/Road';
import { Character } from '../src/models/Character';
import { Obstacle } from '../src/models/Obstacles';
import { Coin } from '../src/models/Collectibles';
import { HUD } from '../src/ui/HUD';
import { GameOverScreen } from '../src/ui/GameOverScreen';

const LANE_WIDTH = 4;
const JUMP_HEIGHT = 3;
const JUMP_DURATION = 0.6;
const SLIDE_DURATION = 0.5;

interface GameSceneProps {
  track: TrackData;
  obstacles: ObstaclePlacement[];
  coins: CoinPlacement[];
}

function GameScene({ track, obstacles, coins }: GameSceneProps) {
  const {
    state,
    currentLane,
    isJumping,
    isSliding,
    isInvincible,
    speed,
    addScore,
    addDistance,
    incrementCombo,
    resetCombo,
    loseLife,
    hasPowerUp,
  } = useGameStore();

  const distanceRef = useRef(0);
  const lanePositionRef = useRef(0); // Smooth lane position
  const jumpProgressRef = useRef(0);
  const collectedCoins = useRef(new Set<number>());
  const hitObstacles = useRef(new Set<number>());
  const characterRef = useRef<THREE.Group>(null);

  const { camera } = useThree();

  useFrame((_, delta) => {
    if (state !== 'PLAYING') return;

    const clampedDelta = Math.min(delta, 0.05); // Clamp to prevent large jumps

    // Move forward
    distanceRef.current += speed * clampedDelta;
    addDistance(speed * clampedDelta);
    // Score accumulates based on distance — use ceil to ensure non-zero per frame
    addScore(Math.max(1, Math.ceil(speed * clampedDelta * 10)));

    // Smooth lane transition
    const targetLane = currentLane * LANE_WIDTH;
    lanePositionRef.current += (targetLane - lanePositionRef.current) * 10 * clampedDelta;

    // Jump physics
    if (isJumping) {
      jumpProgressRef.current += clampedDelta / JUMP_DURATION;
      if (jumpProgressRef.current >= 1) {
        jumpProgressRef.current = 0;
        useGameStore.getState().setJumping(false);
      }
    }

    // Get position on track
    const currentDistance = distanceRef.current;
    if (currentDistance >= track.totalLength * 0.95) {
      // Near end of road — game over
      useGameStore.getState().setState('GAME_OVER');
      return;
    }

    const { position, rotation } = getPositionOnTrack(
      track.curve,
      currentDistance,
      track.totalLength,
      0 // Lane offset applied separately
    );

    // Apply lane offset perpendicular to track direction
    const tangent = track.curve.getTangentAt(
      Math.min(currentDistance / track.totalLength, 0.9999)
    );
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    const charX = position.x + right.x * lanePositionRef.current;
    const charZ = position.z + right.z * lanePositionRef.current;

    // Jump height (parabolic)
    const jumpY = isJumping
      ? Math.sin(jumpProgressRef.current * Math.PI) * JUMP_HEIGHT
      : 0;

    const charY = position.y + jumpY;

    // Update camera - third person follow
    const camOffset = new THREE.Vector3(
      -tangent.x * 15 + up.x * 8,
      8,
      -tangent.z * 15 + up.z * 8
    );
    const camTarget = new THREE.Vector3(charX, charY + 2, charZ);

    camera.position.lerp(camTarget.clone().add(camOffset), 4 * clampedDelta);
    camera.lookAt(camTarget);

    // Collision detection with obstacles
    if (!isInvincible) {
      for (let i = 0; i < obstacles.length; i++) {
        if (hitObstacles.current.has(i)) continue;

        const obs = obstacles[i];
        const distDiff = Math.abs(obs.distance - currentDistance);

        if (distDiff < 2) {
          // Check if character is in same lane as obstacle
          for (const lane of obs.lanes) {
            const laneDiff = Math.abs(currentLane - lane);
            if (laneDiff < 0.5 && !isJumping && !(isSliding && obs.type === 'barrier')) {
              hitObstacles.current.add(i);
              if (!hasPowerUp('shield')) {
                loseLife();
                resetCombo();
              }
              break;
            }
          }
        }
      }
    }

    // Coin collection
    for (let i = 0; i < coins.length; i++) {
      if (collectedCoins.current.has(i)) continue;

      const coin = coins[i];
      const distDiff = Math.abs(coin.distance - currentDistance);
      const magnetRange = hasPowerUp('magnet') ? 8 : 2;

      if (distDiff < magnetRange) {
        const laneDiff = Math.abs(currentLane - coin.lane);
        const laneRange = hasPowerUp('magnet') ? 2 : 0.5;

        if (laneDiff < laneRange) {
          collectedCoins.current.add(i);
          addScore(50);
          incrementCombo();
        }
      }
    }
  });

  // Render visible obstacles (only those near the player)
  const visibleRange = 80; // meters
  const currentDist = distanceRef.current;

  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 20, 10]} intensity={0.8} castShadow />
      <directionalLight position={[-5, 10, -5]} intensity={0.3} color="#4a90d9" />

      {/* Sky */}
      <mesh>
        <sphereGeometry args={[500, 16, 16]} />
        <meshBasicMaterial color="#0f1a2e" side={THREE.BackSide} />
      </mesh>

      {/* Ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[1000, 1000]} />
        <meshStandardMaterial color="#1a1a1a" />
      </mesh>

      {/* Road */}
      <Road geometry={track.roadGeometry} laneMarkings={track.laneMarkingsGeometry} />

      {/* Character */}
      <Character
        position={[0, 0, 0]}
        rotation={[0, 0, 0]}
      />

      {/* Obstacles */}
      {obstacles.map((obs, i) => {
        if (Math.abs(obs.distance - currentDist) > visibleRange) return null;

        return obs.lanes.map((lane, j) => {
          const pos = getPositionOnTrack(
            track.curve,
            obs.distance,
            track.totalLength,
            lane
          );
          if (hitObstacles.current.has(i)) return null;

          return (
            <Obstacle
              key={`obs-${i}-${j}`}
              type={obs.type}
              position={[pos.position.x, pos.position.y - 1, pos.position.z]}
              rotation={[pos.rotation.x, pos.rotation.y, pos.rotation.z]}
            />
          );
        });
      })}

      {/* Coins */}
      {coins.map((coin, i) => {
        if (collectedCoins.current.has(i)) return null;
        if (Math.abs(coin.distance - currentDist) > visibleRange) return null;

        const pos = getPositionOnTrack(
          track.curve,
          coin.distance,
          track.totalLength,
          coin.lane
        );

        return (
          <Coin
            key={`coin-${i}`}
            position={[pos.position.x, pos.position.y, pos.position.z]}
          />
        );
      })}

      {/* Fog for depth */}
      <fog attach="fog" args={['#0f1a2e', 50, 200]} />
    </>
  );
}

export default function GameScreen() {
  const { state, setState, setStreetName, setTrafficLevel, resetGame } =
    useGameStore();
  const [track, setTrack] = useState<TrackData | null>(null);
  const [obstacles, setObstacles] = useState<ObstaclePlacement[]>([]);
  const [coins, setCoins] = useState<CoinPlacement[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingText, setLoadingText] = useState('Getting your location...');

  // Load game data
  useEffect(() => {
    let cancelled = false;

    async function loadGame() {
      try {
        // Step 1: Get location
        setLoadingText('Getting your location...');
        const location = await getPlayerLocation();
        if (cancelled) return;

        // Step 2: Fetch road data
        setLoadingText('Loading nearby streets...');
        const roadSegments = await fetchRoadGeometry(location.lat, location.lng);
        if (cancelled) return;

        // Step 3: Parse and select best road
        setLoadingText('Building your track...');
        const parsedRoads = roadSegments.map((seg) =>
          roadToLocalCoords(seg, location.lat, location.lng)
        );
        const bestRoad = selectBestRoad(parsedRoads);

        if (!bestRoad) {
          throw new Error('No suitable roads found');
        }

        // Step 4: Generate 3D track
        const trackData = generateTrack(bestRoad);
        setTrack(trackData);
        setStreetName(bestRoad.name);

        // Step 5: Fetch traffic data
        setLoadingText('Checking traffic conditions...');
        const traffic = await fetchTrafficFlow(location.lat, location.lng);
        setTrafficLevel(traffic.level);
        if (cancelled) return;

        // Step 6: Generate obstacles and coins
        const config = getObstacleConfig(traffic.level);
        const obstaclePlacements = generateObstaclePlacements(
          trackData.totalLength,
          config,
          Math.floor(location.lat * 10000)
        );
        setObstacles(obstaclePlacements);

        const coinPlacements = generateCoinPlacements(
          trackData.totalLength,
          config,
          obstaclePlacements,
          Math.floor(location.lng * 10000)
        );
        setCoins(coinPlacements);

        setLoading(false);
        setState('PLAYING');
      } catch (error) {
        console.error('Failed to load game:', error);
        setLoadingText('Failed to load. Tap to retry.');
      }
    }

    resetGame();
    loadGame();

    return () => {
      cancelled = true;
    };
  }, []);

  // Swipe gesture handling
  const swipeGesture = Gesture.Pan()
    .onEnd((event) => {
      if (state !== 'PLAYING') return;

      const { translationX, translationY, velocityX, velocityY } = event;

      // Determine swipe direction
      const absX = Math.abs(translationX);
      const absY = Math.abs(translationY);

      if (absX > absY && absX > 20) {
        // Horizontal swipe — lane change
        const store = useGameStore.getState();
        if (translationX > 0) {
          store.setLane(store.currentLane + 1);
        } else {
          store.setLane(store.currentLane - 1);
        }
      } else if (absY > absX && absY > 20) {
        // Vertical swipe
        const store = useGameStore.getState();
        if (translationY < 0 && !store.isJumping) {
          // Swipe up — jump
          store.setJumping(true);
        } else if (translationY > 0 && !store.isSliding) {
          // Swipe down — slide
          store.setSliding(true);
          setTimeout(() => store.setSliding(false), SLIDE_DURATION * 1000);
        }
      }
    });

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#e74c3c" />
        <Text style={styles.loadingText}>{loadingText}</Text>
        <Text style={styles.loadingSubtext}>TRAFFIC SURFER</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GestureDetector gesture={swipeGesture}>
        <View style={styles.canvasContainer}>
          <Canvas
            camera={{ fov: 60, near: 0.1, far: 500, position: [0, 10, -20] }}
            gl={{ antialias: true }}
          >
            {track && (
              <GameScene track={track} obstacles={obstacles} coins={coins} />
            )}
          </Canvas>
        </View>
      </GestureDetector>

      <HUD />

      {state === 'GAME_OVER' && <GameOverScreen />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  canvasContainer: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0a0a1a',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: '#888888',
    fontSize: 16,
    marginTop: 16,
  },
  loadingSubtext: {
    color: '#333333',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 32,
    letterSpacing: 4,
  },
});
