import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useLoginWithEmail } from '@privy-io/expo';

export function LoginScreen() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const { state, sendCode, loginWithCode } = useLoginWithEmail();

  return (
    <View className="flex-1 bg-background justify-center items-center px-6">
      <View className="w-full max-w-sm">
        <Text className="text-3xl font-bold text-foreground mb-2">ChadWallet</Text>
        <Text className="text-muted-foreground mb-8">
          {state.status === 'awaiting-code-input' ? 'Enter the code sent to your email' : 'Sign in to access your wallet'}
        </Text>
        
        {state.status !== 'awaiting-code-input' ? (
          <>
            <View className="mb-4">
              <Text className="text-foreground font-medium mb-2">Email</Text>
              <TextInput
                className="w-full h-12 border border-border rounded-lg px-4 text-foreground bg-card"
                placeholder="chad@example.com"
                placeholderTextColor="#666"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            <TouchableOpacity 
              className="w-full h-12 bg-primary rounded-lg justify-center items-center flex-row"
              onPress={() => sendCode({ email })}
              disabled={state.status === 'sending-code' || !email}
            >
              {state.status === 'sending-code' ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text className="text-primary-foreground font-bold text-lg">Continue with Email</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <View className="mb-4">
              <Text className="text-foreground font-medium mb-2">One-Time Password</Text>
              <TextInput
                className="w-full h-12 border border-border rounded-lg px-4 text-foreground bg-card"
                placeholder="123456"
                placeholderTextColor="#666"
                keyboardType="number-pad"
                value={code}
                onChangeText={setCode}
              />
            </View>

            <TouchableOpacity 
              className="w-full h-12 bg-primary rounded-lg justify-center items-center flex-row"
              onPress={() => loginWithCode({ code })}
              disabled={state.status === 'submitting-code' || !code}
            >
              {state.status === 'submitting-code' ? (
                <ActivityIndicator color="#000" />
              ) : (
                <Text className="text-primary-foreground font-bold text-lg">Verify & Login</Text>
              )}
            </TouchableOpacity>
            
            {state.status === 'error' && (
              <Text className="text-destructive mt-4 text-center">Invalid code or error occurred.</Text>
            )}
          </>
        )}
      </View>
    </View>
  );
}
