import './global.css';
import React, { useEffect } from 'react';
import { StatusBar, View } from 'react-native';
import { useColorScheme } from 'nativewind';
import BootSplash from 'react-native-bootsplash';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootNavigator } from './src/navigation/RootNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { Provider } from 'react-redux';
import { store } from './src/store';

function App() {
  const { colorScheme } = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <View className="flex-1 bg-background">
          <AuthProvider>
            <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
            <RootNavigator />
          </AuthProvider>
        </View>
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
