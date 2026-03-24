import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useGameStore } from '../stores/gameStore';

export function HUD() {
  const { score, combo, multiplier, lives, maxLives, streetName, trafficLevel, distance } =
    useGameStore();

  const trafficColors = {
    green: '#2ecc71',
    yellow: '#f1c40f',
    red: '#e74c3c',
  };

  const trafficLabels = {
    green: 'CLEAR',
    yellow: 'MODERATE',
    red: 'HEAVY',
  };

  return (
    <View style={styles.container} pointerEvents="none">
      {/* Top left: Score */}
      <View style={styles.topLeft}>
        <Text style={styles.score}>{score.toLocaleString()}</Text>
        {multiplier > 1 && (
          <Text style={styles.multiplier}>x{multiplier} COMBO</Text>
        )}
        {streetName ? (
          <Text style={styles.streetName}>{streetName}</Text>
        ) : null}
        <Text style={styles.distance}>{Math.round(distance)}m</Text>
      </View>

      {/* Top right: Traffic indicator */}
      <View style={styles.topRight}>
        <View style={styles.trafficBadge}>
          <View
            style={[styles.trafficDot, { backgroundColor: trafficColors[trafficLevel] }]}
          />
          <Text style={styles.trafficLabel}>{trafficLabels[trafficLevel]}</Text>
        </View>
      </View>

      {/* Top center: Lives */}
      <View style={styles.topCenter}>
        <Text style={styles.lives}>
          {Array.from({ length: maxLives }, (_, i) =>
            i < lives ? '\u2764\uFE0F' : '\u{1F5A4}'
          ).join(' ')}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    paddingTop: 50,
  },
  topLeft: {
    position: 'absolute',
    top: 50,
    left: 16,
  },
  score: {
    fontSize: 36,
    fontWeight: '900',
    color: '#ffffff',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 8,
  },
  multiplier: {
    fontSize: 14,
    fontWeight: '700',
    color: '#f1c40f',
    marginTop: 2,
  },
  streetName: {
    fontSize: 12,
    color: '#888888',
    marginTop: 4,
  },
  distance: {
    fontSize: 11,
    color: '#666666',
    marginTop: 2,
  },
  topRight: {
    position: 'absolute',
    top: 50,
    right: 16,
  },
  trafficBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 6,
  },
  trafficDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  trafficLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#aaaaaa',
  },
  topCenter: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  lives: {
    fontSize: 20,
  },
});
