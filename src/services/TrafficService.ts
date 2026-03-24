import { TrafficLevel } from '../stores/gameStore';

// TomTom Traffic Flow API
// Free tier: 2,500 requests/day
// Sign up at: https://developer.tomtom.com/
const TOMTOM_API_KEY = 'YOUR_TOMTOM_API_KEY'; // Replace with real key

export interface TrafficData {
  level: TrafficLevel;
  currentSpeed: number;
  freeFlowSpeed: number;
  confidence: number;
}

/**
 * Fetch traffic data for a specific road point from TomTom.
 */
export async function fetchTrafficFlow(
  lat: number,
  lng: number
): Promise<TrafficData> {
  // If no API key configured, use simulated data
  if (TOMTOM_API_KEY === 'YOUR_TOMTOM_API_KEY') {
    return getSimulatedTraffic(lat, lng);
  }

  try {
    const url = `https://api.tomtom.com/traffic/services/4/flowSegmentData/absolute/10/json?point=${lat},${lng}&key=${TOMTOM_API_KEY}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`TomTom API returned ${response.status}`);
    }

    const data = await response.json();
    const flow = data.flowSegmentData;

    const currentSpeed = flow.currentSpeed;
    const freeFlowSpeed = flow.freeFlowSpeed;
    const ratio = freeFlowSpeed > 0 ? currentSpeed / freeFlowSpeed : 1;

    let level: TrafficLevel;
    if (ratio > 0.8) level = 'green';
    else if (ratio > 0.5) level = 'yellow';
    else level = 'red';

    return {
      level,
      currentSpeed,
      freeFlowSpeed,
      confidence: flow.confidence || 0.5,
    };
  } catch (error) {
    console.log('TomTom API failed, using simulated traffic:', error);
    return getSimulatedTraffic(lat, lng);
  }
}

/**
 * Simulated traffic data for demo purposes.
 * Uses a deterministic hash of coordinates to produce consistent results.
 */
function getSimulatedTraffic(lat: number, lng: number): TrafficData {
  // Create a deterministic value from coordinates
  const hash = Math.abs(Math.sin(lat * 12345.6789 + lng * 98765.4321));

  // Vary traffic level based on hash — biased toward interesting (yellow/red)
  let level: TrafficLevel;
  let ratio: number;

  if (hash < 0.25) {
    level = 'green';
    ratio = 0.85 + hash * 0.15;
  } else if (hash < 0.65) {
    level = 'yellow';
    ratio = 0.5 + (hash - 0.25) * 0.75;
  } else {
    level = 'red';
    ratio = 0.15 + (hash - 0.65) * 0.5;
  }

  const freeFlowSpeed = 50; // km/h
  const currentSpeed = freeFlowSpeed * ratio;

  return {
    level,
    currentSpeed,
    freeFlowSpeed,
    confidence: 0.8,
  };
}
