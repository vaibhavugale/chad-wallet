import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { usePrivy } from '@privy-io/expo';

export function HomeScreen() {
  const { user, logout } = usePrivy();

  return (
    <View className="flex-1 bg-background justify-center items-center px-6">
      <Text className="text-3xl font-bold text-foreground mb-4">Welcome Chad!</Text>
      <Text className="text-muted-foreground text-center mb-8">
        You are securely authenticated.
        {'\n'}
        {user?.email?.address || user?.id}
      </Text>

      <TouchableOpacity 
        className="w-full max-w-sm h-12 bg-destructive rounded-lg justify-center items-center flex-row"
        onPress={logout}
      >
        <Text className="text-destructive-foreground font-bold text-lg">Sign Out</Text>
      </TouchableOpacity>
    </View>
  );
}
