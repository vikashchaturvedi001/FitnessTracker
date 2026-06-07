import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'fitness-app-state-v1';

const defaultWorkouts = [
  { id: '1', name: 'Running', type: 'Cardio', duration: '35 min', calories: '320', date: 'Today' },
  { id: '2', name: 'Pushups', type: 'Strength', duration: '15 min', calories: '120', date: 'Yesterday' },
  { id: '3', name: 'Cycling', type: 'Cardio', duration: '45 min', calories: '280', date: 'Mon' },
];

const demoUser = {
  id: 'demo-user',
  name: 'Demo User',
  email: 'demo@fitnes.app',
  password: '123456',
};

const FitnessContext = createContext(null);

export function FitnessProvider({ children }) {
  const [user, setUser] = useState(null);
  const [users, setUsers] = useState([demoUser]);
  const [workouts, setWorkouts] = useState(defaultWorkouts);
  const [waterGlasses, setWaterGlasses] = useState(4);
  const [waterGoal, setWaterGoal] = useState(8);
  const [weight, setWeight] = useState(70);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(28);
  const [goal, setGoal] = useState('Weight Loss');
  const [caloriesTarget, setCaloriesTarget] = useState(2200);

  useEffect(() => {
    const loadState = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;

        const saved = JSON.parse(raw);
        setUser(saved.user ?? null);
        setUsers(saved.users ?? [demoUser]);
        setWorkouts(saved.workouts ?? defaultWorkouts);
        setWaterGlasses(saved.waterGlasses ?? 4);
        setWaterGoal(saved.waterGoal ?? 8);
        setWeight(saved.weight ?? 70);
        setHeight(saved.height ?? 175);
        setAge(saved.age ?? 28);
        setGoal(saved.goal ?? 'Weight Loss');
        setCaloriesTarget(saved.caloriesTarget ?? 2200);
      } catch (error) {
        console.log('Unable to load fitness state', error);
      }
    };

    loadState();
  }, []);

  useEffect(() => {
    const persistState = async () => {
      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            user,
            users,
            workouts,
            waterGlasses,
            waterGoal,
            weight,
            height,
            age,
            goal,
            caloriesTarget,
          })
        );
      } catch (error) {
        console.log('Unable to persist fitness state', error);
      }
    };

    persistState();
  }, [user, users, workouts, waterGlasses, waterGoal, weight, height, age, goal, caloriesTarget]);

  const login = async ({ email, password }) => {
    const found = users.find((item) => item.email === email);

    if (!found || found.password !== password) {
      throw new Error('Invalid email or password.');
    }

    setUser(found);
    return found;
  };

  const signup = async ({ name, email, password }) => {
    const exists = users.some((item) => item.email === email);

    if (exists) {
      throw new Error('An account with this email already exists.');
    }

    const newUser = {
      id: Date.now().toString(),
      name,
      email,
      password,
    };

    setUsers((current) => [...current, newUser]);
    setUser(newUser);
    return newUser;
  };

  const forgotPassword = async (email) => {
    const found = users.find((item) => item.email === email);

    if (!found) {
      throw new Error('No account found for this email.');
    }

    return true;
  };

  const logout = () => setUser(null);

  const addWater = () => {
    setWaterGlasses((current) => Math.min(current + 1, waterGoal));
  };

  const addWorkout = (workout) => {
    const newWorkout = {
      id: Date.now().toString(),
      ...workout,
      date: 'Today',
    };

    setWorkouts((current) => [newWorkout, ...current]);
  };

  const updateWorkout = (id, updatedWorkout) => {
    setWorkouts((current) =>
      current.map((item) => (item.id === id ? { ...item, ...updatedWorkout } : item))
    );
  };

  const deleteWorkout = (id) => {
    setWorkouts((current) => current.filter((item) => item.id !== id));
  };

  const value = useMemo(
    () => ({
      user,
      users,
      workouts,
      waterGlasses,
      waterGoal,
      weight,
      height,
      age,
      goal,
      caloriesTarget,
      setWaterGoal,
      setWeight,
      setHeight,
      setAge,
      setGoal,
      setCaloriesTarget,
      login,
      signup,
      forgotPassword,
      logout,
      addWater,
      addWorkout,
      updateWorkout,
      deleteWorkout,
    }),
    [user, users, workouts, waterGlasses, waterGoal, weight, height, age, goal, caloriesTarget]
  );

  return <FitnessContext.Provider value={value}>{children}</FitnessContext.Provider>;
}

export function useFitness() {
  const context = useContext(FitnessContext);

  if (!context) {
    throw new Error('useFitness must be used within FitnessProvider');
  }

  return context;
}
