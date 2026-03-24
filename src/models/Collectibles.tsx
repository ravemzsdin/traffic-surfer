import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { PowerUpType } from '../stores/gameStore';

interface CoinProps {
  position: [number, number, number];
}

export function Coin({ position }: CoinProps) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 3;
      ref.current.position.y = position[1] + Math.sin(Date.now() * 0.003) * 0.15;
    }
  });

  return (
    <mesh ref={ref} position={position}>
      <torusGeometry args={[0.3, 0.1, 8, 16]} />
      <meshStandardMaterial color="#f1c40f" emissive="#f39c12" emissiveIntensity={0.3} />
    </mesh>
  );
}

interface PowerUpProps {
  type: PowerUpType;
  position: [number, number, number];
}

const POWER_UP_COLORS: Record<PowerUpType, string> = {
  speed: '#e74c3c',
  shield: '#3498db',
  magnet: '#9b59b6',
  multiplier: '#f1c40f',
};

const POWER_UP_EMISSIVE: Record<PowerUpType, string> = {
  speed: '#c0392b',
  shield: '#2980b9',
  magnet: '#8e44ad',
  multiplier: '#f39c12',
};

export function PowerUp({ type, position }: PowerUpProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 2;
      ref.current.position.y = position[1] + Math.sin(Date.now() * 0.002) * 0.2;
    }
  });

  return (
    <group ref={ref} position={position}>
      {/* Outer glow box */}
      <mesh>
        <boxGeometry args={[0.7, 0.7, 0.7]} />
        <meshStandardMaterial
          color={POWER_UP_COLORS[type]}
          emissive={POWER_UP_EMISSIVE[type]}
          emissiveIntensity={0.5}
          transparent
          opacity={0.8}
        />
      </mesh>
      {/* Inner diamond */}
      <mesh rotation={[Math.PI / 4, 0, Math.PI / 4]}>
        <boxGeometry args={[0.4, 0.4, 0.4]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive={POWER_UP_COLORS[type]}
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}
