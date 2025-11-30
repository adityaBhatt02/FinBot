import { useState, useEffect } from 'react';
import { User } from '../types';
import { registerUser } from '../api/auth';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for stored user data
    const storedUser = localStorage.getItem('finbot_user');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('[useAuth] Setting user from localStorage:', userData);
        setUser(userData);
      } catch (error) {
        console.error('Error parsing stored user data:', error);
        localStorage.removeItem('finbot_user');
      }
    }
    setLoading(false);
  }, []);

  // Debug effect to log user state changes
  useEffect(() => {
    console.log('[useAuth] User state changed:', user);
  }, [user]);

  const login = async (email: string, name: string): Promise<User> => {
    try {
      const result = await registerUser(email, name);
      if (!result.success) {
        throw new Error(result.error || 'Login failed');
      }
      
      // Ensure the user data has the correct structure
      const userData: User = {
        id: result.data.id,
        email: result.data.email,
        name: result.data.name || '',
        balance: result.data.balance || 0
      };
      
      // Update state and localStorage
      setUser(userData);
      localStorage.setItem('finbot_user', JSON.stringify(userData));
      
      console.log('User logged in successfully:', userData);
      return userData;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('finbot_user');
    console.log('User logged out');
  };

  return { user, login, logout, loading };
};