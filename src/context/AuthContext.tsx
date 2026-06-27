import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface AuthContextType {
  user: { id: string } | null;
  isReady: boolean;
  login: (id: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isReady: false,
  login: async () => {},
  logout: async () => {},
});

const AUTH_STORAGE_KEY = '@privy_user_id';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<{ id: string } | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadStoredUser = async () => {
      try {
        const storedUserId = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (storedUserId) {
          setUser({ id: storedUserId });
        }
      } catch (error) {
        console.error('Failed to load user from storage:', error);
      } finally {
        setIsReady(true);
      }
    };
    
    loadStoredUser();
  }, []);

  const login = async (id: string) => {
    try {
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, id);
      setUser({ id });
    } catch (error) {
      console.error('Failed to save user to storage:', error);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
    } catch (error) {
      console.error('Failed to remove user from storage:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, isReady, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
