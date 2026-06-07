import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFitness } from '../context/FitnessContext';

export default function WorkoutScreen() {
  const navigation = useNavigation();
  const { workouts, addWorkout, updateWorkout, deleteWorkout } = useFitness();
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [duration, setDuration] = useState('');
  const [calories, setCalories] = useState('');
  const [editingId, setEditingId] = useState(null);

  const resetForm = () => {
    setName('');
    setType('');
    setDuration('');
    setCalories('');
    setEditingId(null);
  };

  const handleSave = () => {
    if (!name.trim() || !type.trim() || !duration.trim() || !calories.trim()) {
      Alert.alert('Incomplete workout', 'Enter all fields before saving.');
      return;
    }

    const payload = {
      name: name.trim(),
      type: type.trim(),
      duration: duration.trim(),
      calories: calories.trim(),
    };

    if (editingId) {
      updateWorkout(editingId, payload);
    } else {
      addWorkout(payload);
    }

    resetForm();
  };

  const handleEdit = (workout) => {
    setEditingId(workout.id);
    setName(workout.name);
    setType(workout.type);
    setDuration(workout.duration);
    setCalories(workout.calories);
  };

  const handleDelete = (id) => {
    deleteWorkout(id);
  };

  const renderWorkout = ({ item }) => (
    <View style={styles.itemCard}>
      <View style={{ flex: 1 }}>
        <Text style={styles.itemTitle}>{item.name}</Text>
        <Text style={styles.itemMeta}>{item.type} • {item.duration}</Text>
        <Text style={styles.itemMeta}>{item.calories} calories</Text>
      </View>
      <View style={styles.actionRow}>
        <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
          <Text style={styles.editButtonText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
          <Text style={styles.deleteButtonText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.heading}>Workout tracker</Text>
        <Text style={styles.badge}>{workouts.length} sessions</Text>
      </View>

      <View style={styles.formCard}>
        <TextInput style={styles.input} placeholder="Workout name" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Type" value={type} onChangeText={setType} />
        <TextInput style={styles.input} placeholder="Duration" value={duration} onChangeText={setDuration} />
        <TextInput
          style={styles.input}
          placeholder="Calories"
          keyboardType="numeric"
          value={calories}
          onChangeText={setCalories}
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>{editingId ? 'Update workout' : 'Add workout'}</Text>
        </TouchableOpacity>
        {editingId ? (
          <TouchableOpacity style={styles.cancelButton} onPress={resetForm}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.navButtonText}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('BMI')}>
          <Text style={styles.navButtonText}>BMI</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.navButtonText}>Profile</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={workouts}
        keyExtractor={(item) => item.id}
        renderItem={renderWorkout}
        contentContainerStyle={{ paddingBottom: 28 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    padding: 16,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
  },
  badge: {
    color: '#0F172A',
    backgroundColor: '#E2E8F0',
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 12,
    fontWeight: '700',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 16,
    marginBottom: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  input: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
    backgroundColor: '#FFF',
  },
  saveButton: {
    backgroundColor: '#0F172A',
    borderRadius: 18,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  cancelButton: {
    marginTop: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#334155',
    fontWeight: '700',
  },
  navRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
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
  itemCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTitle: {
    fontWeight: '800',
    fontSize: 16,
    color: '#0F172A',
  },
  itemMeta: {
    marginTop: 5,
    color: '#475569',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    backgroundColor: '#DBEAFE',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  editButtonText: {
    color: '#1D4ED8',
    fontWeight: '700',
  },
  deleteButton: {
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  deleteButtonText: {
    color: '#B91C1C',
    fontWeight: '700',
  },
});
