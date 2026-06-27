import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Sparkles, Compass, User } from 'lucide-react-native';
import { useColorScheme } from 'nativewind';

import { HomeScreen } from '../screens/HomeScreen';
import { MemesScreen } from '../screens/MemesScreen';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { AccountScreen } from '../screens/AccountScreen';

const Tab = createBottomTabNavigator();

export function TabNavigator() {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? '#090D15' : '#FFFFFF',
          borderTopColor: isDark ? '#1E2330' : '#E5E7EB',
          borderTopWidth: 1,
          elevation: 0,
          shadowOpacity: 0,
          height: 85,
          paddingBottom: 8,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#27ED80',
        tabBarInactiveTintColor: isDark ? '#666666' : '#9CA3AF',
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') return <Home color={color} size={24} />;
          if (route.name === 'Memes') return <Sparkles color={color} size={24} />;
          if (route.name === 'Discover') return <Compass color={color} size={24} />;
          if (route.name === 'Account') return <User color={color} size={24} />;
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 4,
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Memes" component={MemesScreen} />
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}
