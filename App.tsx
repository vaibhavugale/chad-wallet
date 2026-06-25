import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, useColorScheme, View } from 'react-native';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PrivyProvider, usePrivy } from '@privy-io/expo';

import { LoginScreen } from './src/screens/LoginScreen';
import { HomeScreen } from './src/screens/HomeScreen';

// NOTE: Replace these with your actual App ID and Client ID from the Privy Dashboard
const PRIVY_APP_ID = "YOUR_APP_ID";
const PRIVY_CLIENT_ID = "YOUR_CLIENT_ID";

function AppContent() {
  const { isReady, user } = usePrivy();

  useEffect(() => {
    // Hide the native splash screen only after Privy SDK has initialized
    if (isReady) {
      BootSplash.hide({ fade: true });
    }
  }, [isReady]);

  // Keep a blank background (or loading state) if Privy isn't ready. 
  // The native splash screen will cover this until BootSplash.hide() is called.
  if (!isReady) {
    return <View style={styles.container} />;
  }

  return (
    <View style={styles.container}>
      {user ? <HomeScreen /> : <LoginScreen />}
    </View>
  );
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <PrivyProvider appId={PRIVY_APP_ID} clientId={PRIVY_CLIENT_ID}>
        <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <AppContent />
      </PrivyProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090D15', // Matching the dark mode background to prevent flash
  },
});

export default App;
