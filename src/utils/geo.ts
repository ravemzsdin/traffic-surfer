import * as THREE from 'three';

// Earth radius in meters
const EARTH_RADIUS = 6371000;

/**
 * Convert lat/lng to local 3D coordinates (meters) centered on an origin point.
 * Uses equirectangular approximation — accurate enough for <1km distances.
 */
export function latLngToLocal(
  lat: number,
  lng: number,
  originLat: number,
  originLng: number
): THREE.Vector3 {
  const dLat = ((lat - originLat) * Math.PI) / 180;
  const dLng = ((lng - originLng) * Math.PI) / 180;
  const cosLat = Math.cos((originLat * Math.PI) / 180);

  const x = dLng * EARTH_RADIUS * cosLat;
  const z = -dLat * EARTH_RADIUS; // Negative because Three.js Z goes into screen

  return new THREE.Vector3(x, 0, z);
}

/**
 * Calculate distance between two lat/lng points in meters (Haversine).
 */
export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Calculate bearing between two points in radians.
 */
export function bearing(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const lat1Rad = (lat1 * Math.PI) / 180;
  const lat2Rad = (lat2 * Math.PI) / 180;

  const y = Math.sin(dLng) * Math.cos(lat2Rad);
  const x =
    Math.cos(lat1Rad) * Math.sin(lat2Rad) -
    Math.sin(lat1Rad) * Math.cos(lat2Rad) * Math.cos(dLng);

  return Math.atan2(y, x);
}

/**
 * Calculate the angle difference between two bearings (in radians).
 * Returns absolute angle in [0, PI].
 */
export function angleDifference(bearing1: number, bearing2: number): number {
  let diff = Math.abs(bearing1 - bearing2);
  if (diff > Math.PI) diff = 2 * Math.PI - diff;
  return diff;
}
