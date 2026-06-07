import React, { useMemo } from 'react';
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import ProgressCircle from '../components/ProgressCircle';
import StatsCard from '../components/StatsCard';
import { useFitness } from '../context/FitnessContext';

const screenWidth = Dimensions.get('window').width - 32;

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user, workouts, waterGlasses, waterGoal, addWater } = useFitness();

  const totalCalories = useMemo(
    () => workouts.reduce((sum, workout) => sum + Number(workout.calories || 0), 0),
    [workouts]
  );

  const workoutCount = workouts.length;
  const progress = Math.min((waterGlasses / waterGoal) * 100, 100);

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [2, 3, 4, 5, 4, 3, 6] }],
  };

  const waterData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [4, 5, 6, 5, 4, 7, 6] }],
  };

  const renderWorkout = ({ item }) => (
    <View style={styles.listCard}>
      <View>
        <Text style={styles.listTitle}>{item.name}</Text>
        <Text style={styles.listMeta}>{item.type}</Text>
      </View>
      <Text style={styles.listCalories}>{item.calories} cal</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View>
        <Text style={styles.eyebrow}>Hello {user?.name || 'Fitness Hero'}</Text>
        <Text style={styles.heading}>Daily activity summary</Text>
        <Text style={styles.subheading}>Track your steps, calories, and hydration in one place.</Text>
      </View>

      <View style={styles.statsRow}>
        <StatsCard label="Calories" value={`${totalCalories}`} accent="#F59E0B" />
        <View style={{ width: 14 }} />
        <StatsCard label="Workouts" value={`${workoutCount}`} accent="#10B981" />
      </View>

      <View style={styles.navRow}>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Workout')}>
          <Text style={styles.navButtonText}>Workout</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('BMI')}>
          <Text style={styles.navButtonText}>BMI</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navButton} onPress={() => navigation.navigate('Profile')}>
          <Text style={styles.navButtonText}>Profile</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.progressCard}>
        <ProgressCircle progress={progress} label="Water goal" color="#0EA5E9" />
        <View style={{ flex: 1, marginLeft: 16 }}>
          <Text style={styles.progressTitle}>{waterGlasses}/{waterGoal} glasses</Text>
          <Text style={styles.progressText}>
            Keep drinking water to maintain energy and recovery.
          </Text>
          <TouchableOpacity style={styles.waterButton} onPress={addWater}>
            <Text style={styles.waterButtonText}>+ Add glass</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.aiCoachCard}>
        <View>
          <Text style={styles.aiCoachTitle}>AI Coach</Text>
          <Text style={styles.aiCoachText}>Get workout, diet, calorie, and trainer guidance powered by AI.</Text>
        </View>
        <TouchableOpacity style={styles.aiCoachButton} onPress={() => navigation.navigate('AI Coach')}>
          <Text style={styles.aiCoachButtonText}>Open coach</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Weekly workout chart</Text>
      </View>
      <View style={styles.chartCard}>
        <LineChart
          data={chartData}
          width={screenWidth}
          height={220}
          chartConfig={{
            backgroundGradientFrom: '#0F172A',
            backgroundGradientTo: '#1D4ED8',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255,255,255,${opacity})`,
            labelColor: (opacity = 1) => `rgba(255,255,255,${opacity})`,
            propsForDots: { r: '4', strokeWidth: '2', stroke: '#fff' },
          }}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Water intake graph</Text>
      </View>
      <View style={styles.chartCard}>
        <BarChart
          data={waterData}
          width={screenWidth}
          height={220}
          yAxisLabel=""
          chartConfig={{
            backgroundGradientFrom: '#ECFEFF',
            backgroundGradientTo: '#DBEAFE',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(14,116,144,${opacity})`,
            labelColor: (opacity = 1) => `rgba(15,23,42,${opacity})`,
          }}
          style={styles.chart}
          verticalLabelRotation={0}
        />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent workouts</Text>
      </View>
      <FlatList
        data={workouts.slice(0, 4)}
        keyExtractor={(item) => item.id}
        renderItem={renderWorkout}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  content: {
    padding: 16,
  },
  eyebrow: {
    color: '#2563EB',
    fontWeight: '700',
    marginBottom: 6,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0F172A',
  },
  subheading: {
    color: '#475569',
    marginTop: 8,
    marginBottom: 18,
  },
  statsRow: {
    flexDirection: 'row',
    marginBottom: 18,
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
  progressCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 26,
    padding: 18,
    marginBottom: 20,
    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  aiCoachCard: {
    backgroundColor: '#E0F2FE',
    borderRadius: 24,
    padding: 18,
    marginBottom: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aiCoachTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#082F49',
  },
  aiCoachText: {
    color: '#075985',
    marginTop: 6,
    lineHeight: 18,
    maxWidth: 220,
  },
  aiCoachButton: {
    backgroundColor: '#082F49',
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  aiCoachButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  progressTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  progressText: {
    color: '#475569',
    marginTop: 6,
    marginBottom: 12,
    lineHeight: 20,
  },
  waterButton: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 18,
    alignSelf: 'flex-start',
  },
  waterButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  sectionHeader: {
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  chartCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    paddingVertical: 8,
    marginBottom: 18,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  chart: {
    borderRadius: 18,
  },
  listCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  listTitle: {
    color: '#0F172A',
    fontWeight: '800',
    fontSize: 16,
  },
  listMeta: {
    color: '#64748B',
    marginTop: 4,
  },
  listCalories: {
    color: '#0F172A',
    fontWeight: '800',
  },
});
