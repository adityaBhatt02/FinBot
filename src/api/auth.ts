import axios from 'axios';
import { RegisterRequest, LoginRequest, AuthResponse, RegisterResponse } from '../types/auth';

const API_BASE_URL = 'http://localhost:8000'; // Backend API URL

const authApi = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const authService = {
  // Register a new user
  async register(data: RegisterRequest): Promise<RegisterResponse> {
    const response = await authApi.post('/register', data);
    return response.data;
  },

  // Login user
  async login(data: LoginRequest): Promise<AuthResponse> {
    const formData = new URLSearchParams();
    formData.append('email', data.email);
    if (data.password) {
      formData.append('password', data.password);
    }

    const response = await authApi.post('/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    return response.data;
  },

  // Get user profile
  async getProfile(email: string) {
    const response = await authApi.get(`/user/profile?email=${encodeURIComponent(email)}`);
    return response.data;
  },

  // Check if user is authenticated
  async checkAuth(): Promise<boolean> {
    try {
      const user = localStorage.getItem('user');
      if (!user) return false;
      
      const userData = JSON.parse(user);
      const profile = await this.getProfile(userData.email);
      return !!profile;
    } catch (error) {
      return false;
    }
  },
};

export default authService; 