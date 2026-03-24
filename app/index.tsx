import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { router } from 'expo-router';
// Background is done with layered Views instead of LinearGradient
import { getPlayerLocation } from '../src/services/LocationService';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const [locationText, setLocationText] = useState('Detecting location...');

  useEffect(() => {
    getPlayerLocation().then((loc) => {
      setLocationText(
        loc.isDemo
          ? `Demo: ${loc.streetName}`
          : `Playing near ${loc.streetName}`
      );
    });
  }, []);

  return (
    <View style={styles.container}>
      {/* Background gradient */}
      <View style={styles.bgGradient}>
        <View style={[styles.bgLayer, styles.bgTop]} />
        <View style={[styles.bgLayer, styles.bgMiddle]} />
        <View style={[styles.bgLayer, styles.bgBottom]} />
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.titleTraffic}>TRAFFIC</Text>
          <Text style={styles.titleSurfer}>SURFER</Text>
          <Text style={styles.subtitle}>YOUR STREETS. YOUR RULES.</Text>
        </View>

        {/* Play button */}
        <TouchableOpacity
          style={styles.playButton}
          onPress={() => router.push('/game')}
          activeOpacity={0.8}
        >
          <Text style={styles.playText}>PLAY</Text>
        </TouchableOpacity>

        {/* Menu items */}
        <TouchableOpacity
          style={styles.menuButton}
          onPress={() => router.push('/leaderboard')}
        >
          <Text style={styles.menuText}>LEADERBOARD</Text>
        </TouchableOpacity>

        {/* Location badge */}
        <View style={styles.locationBadge}>
          <Text style={styles.locationPin}>📍</Text>
          <Text style={styles.locationText}>{locationText}</Text>
        </View>
      </View>

      {/* Version */}
      <Text style={styles.version}>v1.0.0 - Hackathon Build</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  bgGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  bgLayer: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  bgTop: {
    top: 0,
    height: '40%',
    backgroundColor: '#0a0a1a',
  },
  bgMiddle: {
    top: '40%',
    height: '30%',
    backgroundColor: '#1a0a2e',
  },
  bgBottom: {
    top: '70%',
    bottom: 0,
    backgroundColor: '#0a1a3e',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  titleTraffic: {
    fontSize: 52,
    fontWeight: '900',
    color: '#e74c3c',
    letterSpacing: -1,
    textShadowColor: 'rgba(231,76,60,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 20,
  },
  titleSurfer: {
    fontSize: 52,
    fontWeight: '900',
    color: '#f39c12',
    letterSpacing: -1,
    marginTop: -10,
    textShadowColor: 'rgba(243,156,18,0.3)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 20,
  },
  subtitle: {
    fontSize: 13,
    color: '#888888',
    letterSpacing: 4,
    marginTop: 12,
  },
  playButton: {
    width: 200,
    height: 60,
    backgroundColor: '#e74c3c',
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#e74c3c',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  playText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 2,
  },
  menuButton: {
    paddingVertical: 12,
    paddingHorizontal: 28,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#333333',
    marginBottom: 12,
  },
  menuText: {
    fontSize: 14,
    color: '#666666',
    fontWeight: '600',
    letterSpacing: 1,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 40,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    gap: 8,
  },
  locationPin: {
    fontSize: 16,
  },
  locationText: {
    fontSize: 12,
    color: '#888888',
  },
  version: {
    position: 'absolute',
    bottom: 32,
    alignSelf: 'center',
    fontSize: 10,
    color: '#333333',
  },
});
