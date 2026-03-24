import React from 'react';
import { ObstacleType } from '../utils/trafficMapper';

interface ObstacleProps {
  type: ObstacleType;
  position: [number, number, number];
  rotation: [number, number, number];
}

export function Obstacle({ type, position, rotation }: ObstacleProps) {
  switch (type) {
    case 'car':
      return <CarObstacle position={position} rotation={rotation} />;
    case 'truck':
      return <TruckObstacle position={position} rotation={rotation} />;
    case 'cone':
      return <ConeObstacle position={position} rotation={rotation} />;
    case 'barrier':
      return <BarrierObstacle position={position} rotation={rotation} />;
    default:
      return <ConeObstacle position={position} rotation={rotation} />;
  }
}

function CarObstacle({ position, rotation }: Omit<ObstacleProps, 'type'>) {
  return (
    <group position={position} rotation={rotation}>
      {/* Car body */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[1.8, 0.8, 3.5]} />
        <meshStandardMaterial color="#e67e22" />
      </mesh>
      {/* Car roof */}
      <mesh position={[0, 1.1, -0.2]}>
        <boxGeometry args={[1.6, 0.6, 2]} />
        <meshStandardMaterial color="#d35400" />
      </mesh>
      {/* Windshield */}
      <mesh position={[0, 1.0, 0.9]}>
        <boxGeometry args={[1.5, 0.5, 0.05]} />
        <meshStandardMaterial color="#5dade2" opacity={0.7} transparent />
      </mesh>
      {/* Wheels */}
      {[[-0.9, 0.2, 1], [0.9, 0.2, 1], [-0.9, 0.2, -1], [0.9, 0.2, -1]].map(
        (pos, i) => (
          <mesh key={i} position={pos as [number, number, number]}>
            <cylinderGeometry args={[0.25, 0.25, 0.2, 8]} />
            <meshStandardMaterial color="#1a1a1a" />
          </mesh>
        )
      )}
    </group>
  );
}

function TruckObstacle({ position, rotation }: Omit<ObstacleProps, 'type'>) {
  return (
    <group position={position} rotation={rotation}>
      {/* Truck body */}
      <mesh position={[0, 1, 0]}>
        <boxGeometry args={[2.2, 2, 5]} />
        <meshStandardMaterial color="#2ecc71" />
      </mesh>
      {/* Truck cab */}
      <mesh position={[0, 0.8, 3]}>
        <boxGeometry args={[2, 1.5, 1.5]} />
        <meshStandardMaterial color="#27ae60" />
      </mesh>
    </group>
  );
}

function ConeObstacle({ position, rotation }: Omit<ObstacleProps, 'type'>) {
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.4, 0]}>
        <coneGeometry args={[0.25, 0.8, 8]} />
        <meshStandardMaterial color="#ff6600" />
      </mesh>
      {/* Cone base */}
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[0.5, 0.04, 0.5]} />
        <meshStandardMaterial color="#ff6600" />
      </mesh>
      {/* White stripe */}
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.15, 0.2, 0.15, 8]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

function BarrierObstacle({ position, rotation }: Omit<ObstacleProps, 'type'>) {
  return (
    <group position={position} rotation={rotation}>
      {/* Barrier body */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[3, 1, 0.3]} />
        <meshStandardMaterial color="#e74c3c" />
      </mesh>
      {/* White stripes */}
      <mesh position={[-0.8, 0.5, 0.16]}>
        <boxGeometry args={[0.4, 0.8, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.8, 0.5, 0.16]}>
        <boxGeometry args={[0.4, 0.8, 0.01]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* Posts */}
      <mesh position={[-1.3, 0.5, 0]}>
        <boxGeometry args={[0.1, 1, 0.1]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
      <mesh position={[1.3, 0.5, 0]}>
        <boxGeometry args={[0.1, 1, 0.1]} />
        <meshStandardMaterial color="#7f8c8d" />
      </mesh>
    </group>
  );
}
