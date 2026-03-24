import * as THREE from 'three';
import { ParsedRoad } from '../utils/roadParser';

const ROAD_WIDTH = 12; // 3 lanes x 4m
const ROAD_THICKNESS = 0.1;
const LANE_WIDTH = 4;

export interface TrackData {
  curve: THREE.CatmullRomCurve3;
  roadGeometry: THREE.BufferGeometry;
  laneMarkingsGeometry: THREE.BufferGeometry;
  totalLength: number;
}

/**
 * Generate a 3D track mesh from parsed road data.
 */
export function generateTrack(road: ParsedRoad): TrackData {
  // Ensure we have enough points
  if (road.points.length < 2) {
    throw new Error('Road needs at least 2 points');
  }

  // Create smooth curve through road points
  const curve = new THREE.CatmullRomCurve3(road.points, false, 'catmullrom', 0.5);
  const totalLength = curve.getLength();

  // Generate road surface geometry
  const segmentCount = Math.max(Math.ceil(totalLength / 5), 10); // 1 segment per 5m
  const roadGeometry = createRoadGeometry(curve, segmentCount);
  const laneMarkingsGeometry = createLaneMarkings(curve, segmentCount);

  return {
    curve,
    roadGeometry,
    laneMarkingsGeometry,
    totalLength,
  };
}

/**
 * Create the road surface as an extruded flat rectangle along the curve.
 */
function createRoadGeometry(
  curve: THREE.CatmullRomCurve3,
  segments: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const halfWidth = ROAD_WIDTH / 2;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const point = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);

    // Get perpendicular direction (cross tangent with up vector)
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

    // Left edge
    positions.push(
      point.x - right.x * halfWidth,
      point.y + ROAD_THICKNESS,
      point.z - right.z * halfWidth
    );
    // Right edge
    positions.push(
      point.x + right.x * halfWidth,
      point.y + ROAD_THICKNESS,
      point.z + right.z * halfWidth
    );

    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, t * 10, 1, t * 10); // Repeat texture along road

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);

  return geometry;
}

/**
 * Create dashed center lane markings.
 */
function createLaneMarkings(
  curve: THREE.CatmullRomCurve3,
  segments: number
): THREE.BufferGeometry {
  const positions: number[] = [];
  const markingWidth = 0.15;
  const dashLength = 3; // meters
  const gapLength = 3;
  const totalLength = curve.getLength();

  // Two lane lines (between 3 lanes)
  const laneOffsets = [-LANE_WIDTH / 2, LANE_WIDTH / 2]; // Offset from center

  for (const offset of laneOffsets) {
    let distanceCovered = 0;
    let isDash = true;

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const currentDist = t * totalLength;

      // Toggle dash/gap
      while (distanceCovered + (isDash ? dashLength : gapLength) < currentDist) {
        distanceCovered += isDash ? dashLength : gapLength;
        isDash = !isDash;
      }

      if (!isDash) continue; // Skip gaps

      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const up = new THREE.Vector3(0, 1, 0);
      const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

      // Position the marking at the lane offset
      const cx = point.x + right.x * offset;
      const cz = point.z + right.z * offset;
      const cy = point.y + ROAD_THICKNESS + 0.01; // Slightly above road

      positions.push(
        cx - right.x * markingWidth, cy, cz - right.z * markingWidth,
        cx + right.x * markingWidth, cy, cz + right.z * markingWidth
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

/**
 * Get the world position and orientation at a specific distance along the track.
 */
export function getPositionOnTrack(
  curve: THREE.CatmullRomCurve3,
  distance: number,
  totalLength: number,
  laneOffset: number = 0
): { position: THREE.Vector3; rotation: THREE.Euler } {
  const t = Math.min(distance / totalLength, 0.9999);
  const point = curve.getPointAt(t);
  const tangent = curve.getTangentAt(t);

  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(tangent, up).normalize();

  // Apply lane offset
  const position = new THREE.Vector3(
    point.x + right.x * laneOffset * LANE_WIDTH,
    point.y + 1, // Character height above road
    point.z + right.z * laneOffset * LANE_WIDTH
  );

  // Calculate rotation to face along the track
  const angle = Math.atan2(tangent.x, tangent.z);
  const rotation = new THREE.Euler(0, angle, 0);

  return { position, rotation };
}
