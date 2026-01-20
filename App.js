/**
 * Bicycle Time Trial App
 * Main entry point
 */

import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';

import { AppProvider } from './src/context/AppContext';
import MainScreen from './src/screens/MainScreen';
import ConfigScreen from './src/screens/ConfigScreen';
import { initializeAudio, cleanupAudio } from './src/utils/audio';

const Stack = createNativeStackNavigator();

export default function App() {
  // Initialize audio on app start
  useEffect(() => {
    initializeAudio();

    return () => {
      cleanupAudio();
    };
  }, []);

  return (
    <AppProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <Stack.Navigator
          initialRouteName="Main"
          screenOptions={{
            headerStyle: {
              backgroundColor: '#fff',
            },
            headerTintColor: '#333',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            headerShadowVisible: true,
          }}
        >
          <Stack.Screen
            name="Main"
            component={MainScreen}
            options={{
              title: 'Time Trial v2.5',
            }}
          />
          <Stack.Screen
            name="Config"
            component={ConfigScreen}
            options={{
              title: 'Settings',
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
