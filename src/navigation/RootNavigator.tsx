import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import BootSplash from 'react-native-bootsplash';
import { useAuth } from '../context/AuthContext';
import { useColorScheme } from 'nativewind';

import { AuthStack } from './AuthStack';
import { AppStack } from './AppStack';

export function RootNavigator() {
  const { isReady, user } = useAuth();
  const { colorScheme, setColorScheme } = useColorScheme();

  useEffect(() => {
    // Auto-select dark mode by default if not explicitly set to light
    if (colorScheme !== 'light') {
      setColorScheme('dark');
    }
  }, []);

  if (!isReady) {
    // Keep the native bootsplash fully visible while AuthContext initializes
    return null;
  }

  return (
    <NavigationContainer
      theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
      onReady={() => {
        // Hide the bootsplash once the navigation tree is fully mounted
        BootSplash.hide({ fade: true });
      }}
    >
      {user ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
}
