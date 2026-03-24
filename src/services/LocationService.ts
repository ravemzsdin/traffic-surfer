import * as Location from 'expo-location';
import { Platform } from 'react-native';

// Demo fallback: Market Street, San Francisco
const DEMO_LOCATION = {
  lat: 37.7749,
  lng: -122.4194,
  streetName: 'Market St (Demo Mode)',
};

export interface PlayerLocation {
  lat: number;
  lng: number;
  streetName: string;
  isDemo: boolean;
}

/**
 * Try the browser's native Geolocation API directly.
 * More reliable on web than expo-location.
 */
function getBrowserLocation(): Promise<{ lat: number; lng: number } | null> {
  if (Platform.OS !== 'web' || typeof navigator === 'undefined' || !navigator.geolocation) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        console.log('Browser geolocation error:', error.message);
        resolve(null);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}

export async function getPlayerLocation(): Promise<PlayerLocation> {
  try {
    // On web, try the browser's native geolocation first
    if (Platform.OS === 'web') {
      console.log('Web platform detected, trying browser geolocation...');
      const browserLoc = await getBrowserLocation();

      if (browserLoc) {
        console.log('Got browser location:', browserLoc.lat, browserLoc.lng);

        // Try reverse geocode via Nominatim (free, no key needed)
        let streetName = 'Your Street';
        try {
          const resp = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${browserLoc.lat}&lon=${browserLoc.lng}&format=json`,
            { headers: { 'User-Agent': 'TrafficSurfer/1.0' } }
          );
          const data = await resp.json();
          streetName = data.address?.road || data.address?.pedestrian || data.display_name?.split(',')[0] || 'Your Street';
        } catch {
          // Reverse geocode failed, use default
        }

        return {
          lat: browserLoc.lat,
          lng: browserLoc.lng,
          streetName,
          isDemo: false,
        };
      }

      console.log('Browser geolocation failed, falling back to demo mode');
      return { ...DEMO_LOCATION, isDemo: true };
    }

    // On native (iOS/Android), use expo-location
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      console.log('Location permission denied, using demo mode');
      return { ...DEMO_LOCATION, isDemo: true };
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    // Try to reverse geocode for street name
    let streetName = 'Your Street';
    try {
      const [address] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
      if (address?.street) {
        streetName = address.street;
      }
    } catch {
      // Reverse geocode failed, use default
    }

    return {
      lat: location.coords.latitude,
      lng: location.coords.longitude,
      streetName,
      isDemo: false,
    };
  } catch (error) {
    console.log('Location error, using demo mode:', error);
    return { ...DEMO_LOCATION, isDemo: true };
  }
}
