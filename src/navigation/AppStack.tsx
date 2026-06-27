import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TabNavigator } from './TabNavigator';
import { TokenDetailScreen } from '../screens/TokenDetailScreen';

export type RootStackParamList = {
  MainTabs: undefined;
  TokenDetail: { address: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={TabNavigator} />
      <Stack.Screen name="TokenDetail" component={TokenDetailScreen} />
    </Stack.Navigator>
  );
}
