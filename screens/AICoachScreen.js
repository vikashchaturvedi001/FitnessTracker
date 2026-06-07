import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useFitness } from '../context/FitnessContext';
import {
  buildWeeklyReport,
  estimateCalories,
  generateChatReply,
  generateDietRecommendation,
  generateWorkoutRecommendation,
  getMotivationQuote,
} from '../services/aiService';

export default function AICoachScreen() {
  const navigation = useNavigation();
  const { user, workouts, weight, height, age, goal, caloriesTarget, waterGlasses, waterGoal } = useFitness();
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [workoutSuggestion, setWorkoutSuggestion] = useState('');
  const [dietSuggestion, setDietSuggestion] = useState('');
  const [weeklyReport, setWeeklyReport] = useState('');
  const [motivationQuote, setMotivationQuote] = useState('');
  const [calorieEstimate, setCalorieEstimate] = useState(0);
  const [loading, setLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(false);
  const [speedInput, setSpeedInput] = useState('6');
  const [durationInput, setDurationInput] = useState('15');

  const bmi = useMemo(() => {
    const heightInMeters = (height || 0) / 100;
    if (!heightInMeters) return 0;

    return Number((weight / (heightInMeters * heightInMeters)).toFixed(1));
  }, [weight, height]);

  useEffect(() => {
    const loadInsights = async () => {
      setLoading(true);

      try {
        const workoutResult = await generateWorkoutRecommendation({
          weight,
          age,
          goal,
          caloriesTarget,
          workouts,
        });

        const dietResult = await generateDietRecommendation({
          weight,
          age,
          goal,
          bmi,
        });

        setWorkoutSuggestion(workoutResult.text);
        setDietSuggestion(dietResult.text);
        setWeeklyReport(buildWeeklyReport({ workouts, waterGlasses, waterGoal }));
        setMotivationQuote(getMotivationQuote());
        setCalorieEstimate(
          estimateCalories({
            durationMinutes: Number(durationInput) || 15,
            speedKmph: Number(speedInput) || 6,
            weightKg: weight,
            age,
          })
        );
      } finally {
        setLoading(false);
      }
    };

    loadInsights();
  }, [age, caloriesTarget, goal, height, weight, workouts, waterGlasses, waterGoal, durationInput, speedInput]);

  const handleAskTrainer = async () => {
    if (!chatMessage.trim()) {
      Alert.alert('Ask a question', 'Type something like “How to lose belly fat?”');
      return;
    }

    setChatLoading(true);
    try {
      const response = await generateChatReply(chatMessage, { goal, weight, age, bmi });
      setChatHistory((current) => [
        ...current,
        { role: 'user', content: chatMessage.trim() },
        { role: 'assistant', content: response.text },
      ]);
      setChatMessage('');
    } finally {
      setChatLoading(false);
    }
  };

  const handleEstimateCalories = () => {
    setCalorieEstimate(
      estimateCalories({
        durationMinutes: Number(durationInput) || 15,
        speedKmph: Number(speedInput) || 6,
        weightKg: weight,
        age,
      })
    );
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.eyebrow}>AI Coach</Text>
          <Text style={styles.heading}>Smart fitness guidance</Text>
        </View>
        <TouchableOpacity style={styles.navDotButton} onPress={() => navigation.navigate('Home')}>
          <Text style={styles.navDotButtonText}>Home</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subheading}>Use AI-powered recovery, nutrition, and workout insights tuned to your data.</Text>

      <View style={styles.heroCard}>
        <Text style={styles.heroTitle}>AI motivation</Text>
        <Text style={styles.heroQuote}>{motivationQuote || 'Stay consistent and keep moving.'}</Text>
        <Text style={styles.heroMeta}>Logged in as {user?.name || 'Fitness Hero'}</Text>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Workout recommendation</Text>
          {loading ? <ActivityIndicator color="#0F172A" /> : null}
        </View>
        <Text style={styles.sectionText}>{workoutSuggestion || 'Generating a workout plan...'}</Text>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Diet recommendation</Text>
        </View>
        <Text style={styles.sectionText}>{dietSuggestion || 'Diet plan is being generated...'}</Text>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Smart calorie prediction</Text>
        </View>
        <Text style={styles.sectionBody}>Estimate calories from pace, age, and body weight.</Text>
        <View style={styles.inputRow}>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Speed (km/h)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={speedInput}
              onChangeText={setSpeedInput}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Duration (min)</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={durationInput}
              onChangeText={setDurationInput}
            />
          </View>
        </View>
        <TouchableOpacity style={styles.actionButton} onPress={handleEstimateCalories}>
          <Text style={styles.actionButtonText}>Predict calories</Text>
        </TouchableOpacity>
        <Text style={styles.estimateValue}>{calorieEstimate} calories</Text>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Trainer chatbot</Text>
        </View>
        <Text style={styles.sectionBody}>Ask simple fitness questions and get guided answers.</Text>
        <TextInput
          style={styles.chatInput}
          placeholder="How to lose belly fat?"
          value={chatMessage}
          onChangeText={setChatMessage}
          multiline
        />
        <TouchableOpacity style={styles.actionButton} onPress={handleAskTrainer} disabled={chatLoading}>
          <Text style={styles.actionButtonText}>{chatLoading ? 'Thinking...' : 'Ask trainer'}</Text>
        </TouchableOpacity>

        {chatHistory.length > 0 ? (
          <View style={styles.chatHistory}>
            {chatHistory.map((entry, index) => (
              <View key={`${entry.role}-${index}`} style={entry.role === 'user' ? styles.userBubble : styles.assistantBubble}>
                <Text style={entry.role === 'user' ? styles.userBubbleText : styles.assistantBubbleText}>{entry.content}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Weekly AI report</Text>
        </View>
        <Text style={styles.sectionText}>{weeklyReport}</Text>
      </View>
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
    paddingBottom: 32,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  eyebrow: {
    color: '#2563EB',
    fontWeight: '700',
    marginBottom: 6,
  },
  heading: {
    fontSize: 30,
    fontWeight: '800',
    color: '#0F172A',
  },
  subheading: {
    color: '#475569',
    marginBottom: 18,
    lineHeight: 20,
  },
  navDotButton: {
    backgroundColor: '#0F172A',
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  navDotButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  heroCard: {
    backgroundColor: '#0F172A',
    borderRadius: 28,
    padding: 20,
    marginBottom: 18,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontWeight: '800',
    marginBottom: 8,
  },
  heroQuote: {
    color: '#F8FAFC',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 10,
  },
  heroMeta: {
    color: '#CBD5E1',
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    shadowColor: '#0F172A',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionText: {
    color: '#334155',
    lineHeight: 20,
  },
  sectionBody: {
    color: '#64748B',
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  inputGroup: {
    flex: 1,
  },
  inputLabel: {
    color: '#334155',
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#F8FAFC',
  },
  actionButton: {
    marginTop: 12,
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 13,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  estimateValue: {
    marginTop: 12,
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '800',
  },
  chatInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#F8FAFC',
    minHeight: 72,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  chatHistory: {
    marginTop: 10,
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#DBEAFE',
    borderRadius: 16,
    padding: 10,
    marginBottom: 8,
    maxWidth: '90%',
  },
  assistantBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 10,
    marginBottom: 8,
    maxWidth: '90%',
  },
  userBubbleText: {
    color: '#1E3A8A',
    fontWeight: '700',
  },
  assistantBubbleText: {
    color: '#0F172A',
    lineHeight: 18,
  },
});
