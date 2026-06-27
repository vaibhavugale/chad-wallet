import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, Image, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { ChevronLeft, ChevronDown, Check, Link } from 'lucide-react-native';
import { Formik } from 'formik';
import * as Yup from 'yup';
import { useCreateUserMutation } from '../store/api/privyApi';

const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email('Please enter a valid email address')
    .required('Email is required'),
  chainType: Yup.string()
    .oneOf(['ethereum', 'solana'], 'Invalid chain type')
    .required('Chain type is required'),
});

const CHAINS = [
  { id: 'solana', name: 'Solana', color: '#14F195' },
  { id: 'ethereum', name: 'Ethereum', color: '#627EEA' }
];

export function LoginScreen() {
  const { login } = useAuth();
  const [createUser, { isLoading }] = useCreateUserMutation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const handleSignInWithPrivy = async (values: { email: string; chainType: string }) => {
    try {
      const response = await createUser({
        linked_accounts: [
          {
            type: 'email',
            address: values.email
          }
        ],
        wallets: [
          {
            chain_type: values.chainType
          }
        ]
      }).unwrap();

      // If successful, log the user in using their newly created Privy User ID
      login(response.id);
    } catch (error: any) {
      console.error('Privy API Error:', error);
      Alert.alert(
        'Sign In Failed',
        error?.data?.message || 'Could not create user. Ensure your API keys are valid.'
      );
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 relative z-10">
        <Pressable className="absolute left-4 z-10 active:opacity-70">
          <ChevronLeft color="black" size={28} />
        </Pressable>
        <Text className="flex-1 text-center text-lg font-bold text-black">Welcome!</Text>
      </View>

      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View className="flex-1 px-6 justify-center">
          {/* Logo */}
          <View className="items-center mb-12">
            <Image 
              source={require('../../assets/bootsplash/logo.png')} 
              style={{ width: 120, height: 120, resizeMode: 'contain' }}
            />
          </View>

          {/* Form */}
          <Formik
            initialValues={{ email: '', chainType: 'solana' }}
            validationSchema={validationSchema}
            onSubmit={handleSignInWithPrivy}
          >
            {({ handleChange, handleBlur, handleSubmit, setFieldValue, values, errors, touched }) => (
              <View className="z-20">
                <View className="mb-4">
                  <View className={`border rounded-full flex-row items-center bg-white px-4 h-[56px] ${
                    touched.email && errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}>
                    <TextInput
                      className="flex-1 text-black text-center text-base h-full"
                      placeholder="Enter Email Address"
                      placeholderTextColor="#9ca3af"
                      onChangeText={handleChange('email')}
                      onBlur={handleBlur('email')}
                      value={values.email}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>
                  {touched.email && errors.email ? (
                    <Text className="text-red-500 text-sm mt-1 text-center">{errors.email}</Text>
                  ) : null}
                </View>

                {/* Custom Dropdown */}
                <View className="mb-6 relative z-50">
                  <Pressable
                    onPress={() => setDropdownOpen(!dropdownOpen)}
                    className="border border-gray-300 rounded-full h-[56px] flex-row items-center justify-between px-6 bg-white active:opacity-70"
                  >
                    <View className="flex-row items-center space-x-2">
                      <View 
                        className="w-3 h-3 rounded-full mr-2" 
                        style={{ backgroundColor: CHAINS.find(c => c.id === values.chainType)?.color }} 
                      />
                      <Text className="text-black font-medium text-base">
                        {CHAINS.find(c => c.id === values.chainType)?.name}
                      </Text>
                    </View>
                    <ChevronDown color="#6b7280" size={20} />
                  </Pressable>

                  {dropdownOpen ? (
                    <View className="absolute top-[64px] left-0 right-0 bg-white border border-gray-200 rounded-2xl shadow-lg z-50 overflow-hidden">
                      {CHAINS.map((chain, index) => (
                        <Pressable
                          key={chain.id}
                          className={`flex-row items-center justify-between px-6 py-4 ${index !== CHAINS.length - 1 ? 'border-b border-gray-100' : ''} active:bg-gray-50`}
                          onPress={() => {
                            setFieldValue('chainType', chain.id);
                            setDropdownOpen(false);
                          }}
                        >
                          <View className="flex-row items-center space-x-3">
                            <View 
                              className="w-3 h-3 rounded-full mr-3" 
                              style={{ backgroundColor: chain.color }} 
                            />
                            <Text className={`text-base ${values.chainType === chain.id ? 'font-bold text-black' : 'font-medium text-gray-600'}`}>
                              {chain.name}
                            </Text>
                          </View>
                          {values.chainType === chain.id ? (
                            <Check color="#41B036" size={20} />
                          ) : null}
                        </Pressable>
                      ))}
                    </View>
                  ) : null}
                </View>

                <Pressable 
                  className={`bg-[#41B036] h-[56px] rounded-full justify-center items-center mb-4 mt-2 z-10 active:opacity-70 ${isLoading ? 'opacity-50' : ''}`}
                  onPress={() => handleSubmit()}
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text className="text-white font-bold text-base">Create Privy Account</Text>
                  )}
                </Pressable>
              </View>
            )}
          </Formik>
        </View>

        {/* Footer */}
        <View className="px-6 pb-8">
          <Pressable className="border border-gray-300 h-[56px] rounded-full justify-center items-center bg-white active:bg-gray-50">
            <Text className="text-black font-bold text-base">Sign in with Phantom</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
