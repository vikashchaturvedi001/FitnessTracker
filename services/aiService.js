const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';
const OPENAI_MODEL = 'gpt-4o-mini';

const fallbackMotivationQuotes = [
  'No pain, no gain. Keep showing up.',
  'Consistency beats intensity. Small wins add up.',
  "Your future self will thank you for today's workout.",
  'Drink water, move more, and stay focused.',
];

function getApiKey() {
  return process.env.EXPO_PUBLIC_OPENAI_API_KEY || '';
}

async function requestAI(prompt, fallbackText) {
  const apiKey = getApiKey();

  if (!apiKey) {
    return {
      text: fallbackText,
      usedFallback: true,
    };
  }

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        messages: [
          {
            role: 'system',
            content:
              'You are a fitness coach for a mobile fitness tracker. Respond with practical, cheerful, and concise recommendations.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI request failed: ${response.status}`);
    }

    const data = await response.json();
    const text = data?.choices?.[0]?.message?.content?.trim();

    if (!text) {
      throw new Error('No response content from AI service.');
    }

    return {
      text,
      usedFallback: false,
    };
  } catch (error) {
    console.log('AI fallback used:', error.message);
    return {
      text: fallbackText,
      usedFallback: true,
    };
  }
}

export function estimateCalories({ durationMinutes, speedKmph, weightKg, age }) {
  const safeDuration = Number(durationMinutes) || 0;
  const safeSpeed = Number(speedKmph) || 0;
  const safeWeight = Number(weightKg) || 0;
  const safeAge = Number(age) || 25;

  const intensityFactor = safeSpeed >= 8 ? 1.35 : safeSpeed >= 6 ? 1.15 : 0.9;
  const ageFactor = safeAge >= 45 ? 0.92 : 1;
  const calorieEstimate = Math.round(safeDuration * (6 + safeWeight * 0.08) * intensityFactor * ageFactor);

  return Math.max(30, calorieEstimate);
}

export function generateFallbackWorkoutRecommendation({ goal, weight, age, caloriesTarget, workouts = [] }) {
  const previousExercises = workouts.slice(0, 4).map((item) => item.name).join(', ') || 'running, pushups, cycling';
  const calorieTarget = Number(caloriesTarget) || 2200;

  return `Workout suggestion for ${goal || 'fitness'}:\n- Running: 20 min at steady pace\n- Pushups: 3 sets of 10\n- Cycling: 15 min\nBased on ${weight}kg body weight, age ${age}, calorie target ${calorieTarget}, and recent workouts (${previousExercises}).`;
}

export function generateFallbackDietRecommendation({ bmi, goal }) {
  const safeGoal = goal || 'fitness';

  return `Diet suggestion for ${safeGoal} with BMI ${bmi.toFixed(1)}:\nBreakfast: Oats, banana, milk\nLunch: Brown rice, chicken, salad\nSnack: Greek yogurt and berries\nDinner: Lean protein, vegetables, and a small portion of rice or quinoa.`;
}

export function generateFallbackChatReply(message) {
  const lower = String(message || '').toLowerCase();

  if (lower.includes('belly fat')) {
    return 'To reduce belly fat, combine steady cardio, strength training, and a calorie deficit. Try 20–30 minutes of brisk walking, 3 full-body strength sessions, and a protein-rich diet.';
  }

  if (lower.includes('chest')) {
    return 'For chest strength, pushups, incline pushups, and bench presses are excellent. Start with 2–3 sets and focus on controlled form.';
  }

  return 'Stay consistent, prioritize recovery, and aim for daily movement. If you want, I can suggest a routine based on your goal.';
}

export async function generateWorkoutRecommendation(context) {
  const prompt = `Suggest a practical workout plan for a fitness user with these details: weight ${context.weight}kg, age ${context.age}, goal ${context.goal}, daily calorie target ${context.caloriesTarget}, previous workouts ${context.workouts.map((item) => `${item.name} (${item.duration})`).join(', ') || 'none'}. Return a short, friendly plan with workout names and durations.`;
  const fallback = generateFallbackWorkoutRecommendation(context);

  return requestAI(prompt, fallback);
}

export async function generateDietRecommendation(context) {
  const prompt = `Suggest a simple diet plan for a user with BMI ${context.bmi.toFixed(1)}, goal ${context.goal}, weight ${context.weight}kg, and age ${context.age}. Return meal ideas for breakfast, lunch, snack, and dinner.`;
  const fallback = generateFallbackDietRecommendation(context);

  return requestAI(prompt, fallback);
}

export async function generateChatReply(message, context) {
  const prompt = `You are a beginner-friendly fitness trainer. A user asks: "${message}". The user's goal is ${context.goal}, weight ${context.weight}kg, age ${context.age}, BMI ${context.bmi.toFixed(1)}. Give a concise answer with simple steps.`;
  const fallback = generateFallbackChatReply(message);

  return requestAI(prompt, fallback);
}

export function buildWeeklyReport({ workouts, waterGlasses, waterGoal }) {
  const totalCalories = workouts.reduce((sum, workout) => sum + Number(workout.calories || 0), 0);
  const workoutCount = workouts.length;
  const hydrationRatio = Math.min((waterGlasses / waterGoal) * 100, 100);
  const improvementMessage = workoutCount >= 4 ? 'You are showing steady progress this week.' : 'Add one more workout this week to build momentum.';

  return `Weekly AI report:\n- Workouts completed: ${workoutCount}\n- Calories burned: ${totalCalories}\n- Hydration: ${Math.round(hydrationRatio)}% of goal\n- Insight: ${improvementMessage} Keep drinking water and recover well.`;
}

export function getMotivationQuote() {
  return fallbackMotivationQuotes[Math.floor(Math.random() * fallbackMotivationQuotes.length)];
}
