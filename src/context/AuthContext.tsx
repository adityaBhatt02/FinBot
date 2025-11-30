import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { authService } from '../api/auth';

const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUserState] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('finbot_user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUserState(userData);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('finbot_user');
      }
    }
    setIsLoading(false);
  }, []);

  // Custom setUser function with logging
  const setUser = (userData: User | null) => {
    console.log('AuthContext: Setting user to:', userData);
    setUserState(userData);
    if (userData) {
      localStorage.setItem('finbot_user', JSON.stringify(userData));
      console.log('AuthContext: User saved to localStorage');
    } else {
      localStorage.removeItem('finbot_user');
      console.log('AuthContext: User removed from localStorage');
    }
  };

  // Computed property for authentication status
  const isAuthenticated = !!user;
  console.log('AuthContext: isAuthenticated =', isAuthenticated, 'user =', user);

  const login = async (email: string, password: string = '') => {
    try {
      // Use the proper auth service for login
      const response = await authService.login({ email, password });
      if (response.success) {
        const userData = response.user;
        setUser(userData);
        return userData;
      } else {
        throw new Error('Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const register = async (email: string, name: string, userType: string = 'user') => {
    try {
      // Use the register endpoint for new users
      const response = await authService.register({ email, name, user_type: userType });
      const userData = response;
      setUser(userData);
      return userData;
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
  };

  const refreshUser = async () => {
    if (user?.email) {
      try {
        const freshUserData = await authService.getProfile(user.email);
        setUser(freshUserData);
        console.log('AuthContext: User data refreshed from database');
      } catch (error) {
        console.error('Error refreshing user data:', error);
      }
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, isLoading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext); 