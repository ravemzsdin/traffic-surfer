import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { router } from 'expo-router';
import {
  getFullLeaderboard,
  LeaderboardEntry,
} from '../src/services/LeaderboardService';
import { useGameStore } from '../src/stores/gameStore';

export default function LeaderboardScreen() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const { streetName, score } = useGameStore();

  useEffect(() => {
    const routeName = streetName || 'Market St';
    getFullLeaderboard(routeName, score).then(setEntries);
  }, [streetName, score]);

  const renderEntry = ({
    item,
    index,
  }: {
    item: LeaderboardEntry;
    index: number;
  }) => {
    const rankColors = ['#f1c40f', '#bdc3c7', '#cd7f32'];
    const rankColor = index < 3 ? rankColors[index] : '#555555';

    return (
      <View
        style={[
          styles.entry,
          item.isPlayer && styles.playerEntry,
        ]}
      >
        <Text style={[styles.rank, { color: rankColor }]}>#{index + 1}</Text>
        <View style={styles.entryInfo}>
          <Text
            style={[styles.entryName, item.isPlayer && styles.playerName]}
          >
            {item.name}
          </Text>
          <Text style={styles.entryDate}>{item.date}</Text>
        </View>
        <View style={styles.entryScore}>
          <Text style={styles.entryScoreValue}>
            {item.score.toLocaleString()}
          </Text>
          <Text style={styles.entryDistance}>{item.distance}m</Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>LEADERBOARD</Text>
        <Text style={styles.routeName}>
          {streetName || 'Market St'}
        </Text>
      </View>

      <FlatList
        data={entries}
        renderItem={renderEntry}
        keyExtractor={(_, i) => i.toString()}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No scores yet. Play to set a record!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a1a',
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  backButton: {
    color: '#888888',
    fontSize: 14,
    marginBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    color: '#ffffff',
    letterSpacing: 2,
  },
  routeName: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  list: {
    padding: 16,
  },
  entry: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  playerEntry: {
    backgroundColor: 'rgba(231,76,60,0.1)',
    borderColor: 'rgba(231,76,60,0.2)',
  },
  rank: {
    fontSize: 20,
    fontWeight: '900',
    width: 50,
  },
  entryInfo: {
    flex: 1,
  },
  entryName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#cccccc',
  },
  playerName: {
    color: '#e74c3c',
  },
  entryDate: {
    fontSize: 10,
    color: '#555555',
    marginTop: 2,
  },
  entryScore: {
    alignItems: 'flex-end',
  },
  entryScoreValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#ffffff',
  },
  entryDistance: {
    fontSize: 10,
    color: '#666666',
    marginTop: 2,
  },
  empty: {
    color: '#555555',
    textAlign: 'center',
    marginTop: 40,
    fontSize: 14,
  },
});
