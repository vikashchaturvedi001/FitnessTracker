import React, { useMemo } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFitness } from '../context/FitnessContext';

export default function BmiScreen() {
  const navigation = useNavigation();
  const { weight, height, setWeight, setHeight } = useFitness();

  const bmi = useMemo(() => {
    const heightInMeters = height / 100;

    if (!heightInMeters) {
      return 0;
    }

    return Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
  }, [weight, height]);

  const category = useMemo(() => {
    if (bmi < 18.5) return 'Underweight';
    if (bmi < 25) return 'Healthy';
    if (bmi < 30) return 'Overweight';
    return 'Obese';
  }, [bmi]);

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>BMI calculator</Text>
      <Text style={styles.subheading}>Formula: BMI = Weight / Height²</Text>

      <View style={styles.card}>
        <Text style={styles.value}>{bmi}</Text>
        <Text style={styles.category}>{category}</Text>
        <Text style={styles.note}>Ideal range for most adults is 18.5 to 24.9.</Text>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Weight (kg)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={String(weight)}
          onChangeText={(value) => setWeight(Number(value) || 0)}
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Height (cm)</Text>
        <TextInput
          style={styles.input}
          keyboardType="numeric"
          value={String(height)}
          onChangeText={(value) => setHeight(Number(value) || 0)}
        />
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.navButtonText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Workout')}>
          <Text style={styles.navButtonText}>Workout</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.navButtonText}>Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 20,
    justifyContent: 'center',
  },
  heading: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0F172A',
  },
  subheading: {
    color: '#475569',
    marginTop: 8,
    marginBottom: 24,
  },
  card: {
    backgroundColor: '#0F172A',
    borderRadius: 28,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  value: {
    color: '#FFFFFF',
    fontSize: 42,
    fontWeight: '800',
  },
  category: {
    color: '#F8FAFC',
    fontSize: 18,
    marginTop: 8,
    fontWeight: '700',
  },
  note: {
    color: '#E2E8F0',
    marginTop: 10,
    textAlign: 'center',
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#334155',
    marginBottom: 8,
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  navButton: {
    flex: 1,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 12,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  navButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
});
