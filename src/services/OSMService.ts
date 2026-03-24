import { RoadSegment, parseOSMResponse } from '../utils/roadParser';

const OVERPASS_URL = 'https://overpass-api.de/api/interpreter';

/**
 * Fetch road geometry from OpenStreetMap Overpass API.
 * Queries roads within a radius around the given coordinates.
 */
export async function fetchRoadGeometry(
  lat: number,
  lng: number,
  radiusMeters: number = 500
): Promise<RoadSegment[]> {
  const query = `
    [out:json][timeout:5];
    (
      way["highway"~"^(residential|tertiary|secondary|primary|trunk)$"](around:${radiusMeters},${lat},${lng});
    );
    out body;
    >;
    out skel qt;
  `;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const response = await fetch(OVERPASS_URL, {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Overpass API returned ${response.status}`);
    }

    const data = await response.json();
    const roads = parseOSMResponse(data);

    // If no roads found with 500m, try 100m fallback (faster query)
    if (roads.length === 0 && radiusMeters > 100) {
      console.log('No roads found at 500m, trying wider search...');
      return fetchRoadGeometry(lat, lng, 1000);
    }

    return roads;
  } catch (error) {
    if (radiusMeters === 500) {
      // Try smaller radius as fallback
      console.log('Overpass timeout, trying 100m radius...');
      return fetchRoadGeometry(lat, lng, 100);
    }
    console.error('Failed to fetch road geometry:', error);
    return getDemoRoadData();
  }
}

/**
 * Hardcoded demo road data for Market Street, SF.
 * Used as fallback when API is unreachable.
 */
function getDemoRoadData(): RoadSegment[] {
  // Generate a long Market Street demo road (~1.5km, enough for 3+ minutes of gameplay)
  const nodes: { lat: number; lng: number }[] = [];
  const startLat = 37.7749;
  const startLng = -122.4194;
  const stepLat = 0.00012; // ~13m per step
  const stepLng = 0.00035; // Market St runs NE

  for (let i = 0; i < 120; i++) {
    // Add slight curves for visual interest
    const curve = Math.sin(i * 0.05) * 0.00003;
    nodes.push({
      lat: startLat + i * stepLat + curve,
      lng: startLng + i * stepLng,
    });
  }

  return [
    {
      id: 1,
      name: 'Market St',
      highway: 'primary',
      nodes,
    },
  ];
}
