import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useGameStore } from '../stores/gameStore';
import { router } from 'expo-router';

export function GameOverScreen() {
  const { score, highScore, distance, combo, resetGame } = useGameStore();

  const handlePlayAgain = () => {
    resetGame();
  };

  const handleHome = () => {
    useGameStore.getState().setState('MENU');
    router.replace('/');
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.gameOver}>GAME OVER</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{score.toLocaleString()}</Text>
            <Text style={styles.statLabel}>SCORE</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>{Math.round(distance)}m</Text>
            <Text style={styles.statLabel}>DISTANCE</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statValue}>x{combo}</Text>
            <Text style={styles.statLabel}>BEST COMBO</Text>
          </View>
        </View>

        <Text style={styles.highScore}>
          HIGH SCORE: {highScore.toLocaleString()}
        </Text>

        <TouchableOpacity style={styles.playAgainBtn} onPress={handlePlayAgain}>
          <Text style={styles.playAgainText}>PLAY AGAIN</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.homeBtn} onPress={handleHome}>
          <Text style={styles.homeText}>HOME</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  card: {
    backgroundColor: '#1a1a2e',
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  gameOver: {
    fontSize: 36,
    fontWeight: '900',
    color: '#e74c3c',
    letterSpacing: 2,
    marginBottom: 24,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 16,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 10,
    color: '#888888',
    marginTop: 4,
    letterSpacing: 1,
  },
  highScore: {
    fontSize: 14,
    color: '#f1c40f',
    fontWeight: '700',
    marginBottom: 24,
  },
  playAgainBtn: {
    backgroundColor: '#e74c3c',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
    marginBottom: 12,
    width: '100%',
    alignItems: 'center',
  },
  playAgainText: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
    letterSpacing: 1,
  },
  homeBtn: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#444',
  },
  homeText: {
    fontSize: 14,
    color: '#888888',
    fontWeight: '600',
  },
});
