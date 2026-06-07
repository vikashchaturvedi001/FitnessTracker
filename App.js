import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import { FitnessProvider, useFitness } from './context/FitnessContext';
import HomeScreen from './screens/HomeScreen';
import LoginScreen from './screens/LoginScreen';
import SignupScreen from './screens/SignupScreen';
import ForgotPasswordScreen from './screens/ForgotPasswordScreen';
import WorkoutScreen from './screens/WorkoutScreen';
import BmiScreen from './screens/BmiScreen';
import ProfileScreen from './screens/ProfileScreen';
import AICoachScreen from './screens/AICoachScreen';

const AuthStack = createNativeStackNavigator();
const MainStack = createNativeStackNavigator();

function MainNavigator() {
  return (
    <MainStack.Navigator screenOptions={{ headerShown: false }}>
      <MainStack.Screen name="Home" component={HomeScreen} />
      <MainStack.Screen name="Workout" component={WorkoutScreen} />
      <MainStack.Screen name="BMI" component={BmiScreen} />
      <MainStack.Screen name="Profile" component={ProfileScreen} />
      <MainStack.Screen name="AI Coach" component={AICoachScreen} />
    </MainStack.Navigator>
  );
}

function AppNavigator() {
  const { user } = useFitness();

  return (
    <NavigationContainer>
      <StatusBar style="dark" />
      {user ? (
        <MainNavigator />
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false }}>
          <AuthStack.Screen name="Login" component={LoginScreen} />
          <AuthStack.Screen name="Signup" component={SignupScreen} />
          <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <FitnessProvider>
      <AppNavigator />
    </FitnessProvider>
  );
}
