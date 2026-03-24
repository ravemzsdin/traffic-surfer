import React from 'react';
import * as THREE from 'three';

interface RoadProps {
  geometry: THREE.BufferGeometry;
  laneMarkings: THREE.BufferGeometry;
}

export function Road({ geometry, laneMarkings }: RoadProps) {
  return (
    <group>
      {/* Road surface */}
      <mesh geometry={geometry} receiveShadow>
        <meshStandardMaterial
          color="#2a2a2a"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Lane markings */}
      <lineSegments geometry={laneMarkings}>
        <lineBasicMaterial color="#666666" linewidth={2} />
      </lineSegments>

      {/* Road edges / curbs */}
      <mesh geometry={geometry}>
        <meshStandardMaterial
          color="#444444"
          wireframe
          transparent
          opacity={0.1}
        />
      </mesh>
    </group>
  );
}
