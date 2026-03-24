import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber/native';
import * as THREE from 'three';
import { useGameStore } from '../stores/gameStore';

interface CharacterProps {
  position: [number, number, number];
  rotation: [number, number, number];
}

/**
 * Low-poly Minecraft-style character built from BoxGeometry.
 * Animated run cycle via leg rotation in useFrame.
 */
export function Character({ position, rotation }: CharacterProps) {
  const groupRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Mesh>(null);
  const rightLegRef = useRef<THREE.Mesh>(null);
  const leftArmRef = useRef<THREE.Mesh>(null);
  const rightArmRef = useRef<THREE.Mesh>(null);

  const { isJumping, isSliding, state } = useGameStore();

  useFrame((_, delta) => {
    if (state !== 'PLAYING') return;

    // Run animation: swing legs and arms
    const time = Date.now() * 0.008;
    const swingAngle = Math.sin(time) * 0.8;

    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = swingAngle;
      rightLegRef.current.rotation.x = -swingAngle;
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = -swingAngle * 0.6;
      rightArmRef.current.rotation.x = swingAngle * 0.6;
    }
  });

  const scaleY = isSliding ? 0.5 : 1;
  const offsetY = isSliding ? -0.5 : 0;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={[1, scaleY, 1]}
    >
      <group position={[0, offsetY, 0]}>
        {/* Head */}
        <mesh position={[0, 1.9, 0]}>
          <boxGeometry args={[0.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#ffd5a0" />
        </mesh>

        {/* Hair */}
        <mesh position={[0, 2.2, 0]}>
          <boxGeometry args={[0.55, 0.15, 0.55]} />
          <meshStandardMaterial color="#3d2b1f" />
        </mesh>

        {/* Body */}
        <mesh position={[0, 1.2, 0]}>
          <boxGeometry args={[0.6, 0.8, 0.35]} />
          <meshStandardMaterial color="#e74c3c" />
        </mesh>

        {/* Belt */}
        <mesh position={[0, 0.85, 0]}>
          <boxGeometry args={[0.62, 0.1, 0.36]} />
          <meshStandardMaterial color="#2c3e50" />
        </mesh>

        {/* Left Arm */}
        <mesh ref={leftArmRef} position={[-0.45, 1.3, 0]}>
          <boxGeometry args={[0.2, 0.7, 0.25]} />
          <meshStandardMaterial color="#e74c3c" />
        </mesh>

        {/* Right Arm */}
        <mesh ref={rightArmRef} position={[0.45, 1.3, 0]}>
          <boxGeometry args={[0.2, 0.7, 0.25]} />
          <meshStandardMaterial color="#e74c3c" />
        </mesh>

        {/* Left Leg */}
        <mesh ref={leftLegRef} position={[-0.15, 0.4, 0]}>
          <boxGeometry args={[0.25, 0.7, 0.3]} />
          <meshStandardMaterial color="#2c3e50" />
        </mesh>

        {/* Right Leg */}
        <mesh ref={rightLegRef} position={[0.15, 0.4, 0]}>
          <boxGeometry args={[0.25, 0.7, 0.3]} />
          <meshStandardMaterial color="#2c3e50" />
        </mesh>

        {/* Shoes */}
        <mesh position={[-0.15, 0.05, 0.05]}>
          <boxGeometry args={[0.27, 0.15, 0.4]} />
          <meshStandardMaterial color="#e67e22" />
        </mesh>
        <mesh position={[0.15, 0.05, 0.05]}>
          <boxGeometry args={[0.27, 0.15, 0.4]} />
          <meshStandardMaterial color="#e67e22" />
        </mesh>
      </group>
    </group>
  );
}
