import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function StatsCard({ label, value, accent = '#2563EB' }) {
  return (
    <View style={[styles.card, { borderColor: accent }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 24,
    padding: 16,
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    shadowColor: '#0F172A',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  label: {
    color: '#475569',
    fontSize: 13,
    marginBottom: 8,
  },
  value: {
    color: '#0F172A',
    fontSize: 22,
    fontWeight: '800',
  },
});
