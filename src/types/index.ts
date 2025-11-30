export interface User {
  id: number;
  email: string;
  name: string;
  balance?: number;
  user_type?: string;
}

export interface RegisterRequest {
  email: string;
  name: string;
  balance?: number;
  user_type?: string;
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface AuthResponse {
  success: boolean;
  user: User;
  redirect?: string;
}

export interface RegisterResponse {
  id: number;
  email: string;
  name: string;
  balance?: number;
  user_type: string;
}

export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  typing?: boolean;
}

export interface ChatResponse {
  intent: string;
  confidence: number;
  response: string;
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
  category: string;
}

export interface SpendingAnalysis {
  categories: Record<string, number>;
  chart: string; // base64 image
}

export interface Escalation {
  id: string;
  user_id: string;
  message: string;
  status: 'pending' | 'resolved';
  created_at: string;
  user_name?: string;
  user_email?: string;
}