import * as THREE from 'three';
import { latLngToLocal, bearing, angleDifference } from './geo';

export interface RoadNode {
  lat: number;
  lng: number;
}

export interface RoadSegment {
  id: number;
  name: string;
  nodes: RoadNode[];
  highway: string;
}

export interface ParsedRoad {
  name: string;
  points: THREE.Vector3[];
  totalLength: number;
}

/**
 * Parse raw OSM Overpass API JSON response into road segments.
 */
export function parseOSMResponse(data: any): RoadSegment[] {
  const nodes = new Map<number, RoadNode>();
  const ways: RoadSegment[] = [];

  if (!data?.elements) return [];

  // First pass: collect all nodes
  for (const el of data.elements) {
    if (el.type === 'node') {
      nodes.set(el.id, { lat: el.lat, lng: el.lon });
    }
  }

  // Second pass: collect ways with resolved nodes
  for (const el of data.elements) {
    if (el.type === 'way' && el.tags?.highway) {
      const wayNodes: RoadNode[] = [];
      for (const nodeId of el.nodes) {
        const node = nodes.get(nodeId);
        if (node) wayNodes.push(node);
      }

      // Skip roads with fewer than 3 nodes (can't make a useful curve)
      if (wayNodes.length < 3) continue;

      ways.push({
        id: el.id,
        name: el.tags.name || el.tags.ref || 'Unnamed Road',
        nodes: wayNodes,
        highway: el.tags.highway,
      });
    }
  }

  return ways;
}

/**
 * Convert a road segment to local 3D coordinates.
 */
export function roadToLocalCoords(
  road: RoadSegment,
  originLat: number,
  originLng: number
): ParsedRoad {
  const points = road.nodes.map((n) =>
    latLngToLocal(n.lat, n.lng, originLat, originLng)
  );

  let totalLength = 0;
  for (let i = 1; i < points.length; i++) {
    totalLength += points[i].distanceTo(points[i - 1]);
  }

  return {
    name: road.name,
    points,
    totalLength,
  };
}

/**
 * Select the best road to use as the game track.
 * Prioritizes: longest road, named roads, closer to origin.
 */
export function selectBestRoad(roads: ParsedRoad[]): ParsedRoad | null {
  if (roads.length === 0) return null;

  // Strongly prefer roads with real names
  const namedRoads = roads.filter((r) => r.name !== 'Unnamed Road');
  const pool = namedRoads.length > 0 ? namedRoads : roads;

  return pool.sort((a, b) => {
    // Prefer longer roads (more gameplay)
    return b.totalLength - a.totalLength;
  })[0];
}

/**
 * Find the best continuation road at an intersection.
 * Picks the road with the smallest angle change (straightest path).
 */
export function findContinuationRoad(
  currentRoad: RoadSegment,
  allRoads: RoadSegment[],
  atEnd: boolean
): RoadSegment | null {
  const currentNodes = currentRoad.nodes;
  const endNode = atEnd
    ? currentNodes[currentNodes.length - 1]
    : currentNodes[0];
  const prevNode = atEnd
    ? currentNodes[currentNodes.length - 2]
    : currentNodes[1];

  const currentBearing = bearing(
    prevNode.lat,
    prevNode.lng,
    endNode.lat,
    endNode.lng
  );

  let bestRoad: RoadSegment | null = null;
  let bestAngle = Infinity;

  for (const road of allRoads) {
    if (road.id === currentRoad.id) continue;

    // Check if road shares an endpoint with current road's end
    const firstNode = road.nodes[0];
    const lastNode = road.nodes[road.nodes.length - 1];

    let nextNode: RoadNode | null = null;
    let connectionAtStart = false;

    const THRESHOLD = 0.00005; // ~5m

    if (
      Math.abs(firstNode.lat - endNode.lat) < THRESHOLD &&
      Math.abs(firstNode.lng - endNode.lng) < THRESHOLD
    ) {
      nextNode = road.nodes[1];
      connectionAtStart = true;
    } else if (
      Math.abs(lastNode.lat - endNode.lat) < THRESHOLD &&
      Math.abs(lastNode.lng - endNode.lng) < THRESHOLD
    ) {
      nextNode = road.nodes[road.nodes.length - 2];
      connectionAtStart = false;
    }

    if (!nextNode) continue;

    const nextBearing = bearing(
      endNode.lat,
      endNode.lng,
      nextNode.lat,
      nextNode.lng
    );
    const angle = angleDifference(currentBearing, nextBearing);

    if (angle < bestAngle) {
      bestAngle = angle;
      bestRoad = road;
    }
  }

  // Only continue if the turn is less than 90 degrees
  if (bestAngle > Math.PI / 2) return null;

  return bestRoad;
}
