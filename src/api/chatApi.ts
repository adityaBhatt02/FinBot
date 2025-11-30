import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export interface ChatRequest {
  message: string;
  user_id: number;
}

export interface ChatResponse {
  success: boolean;
  intent?: string;
  response?: string;
  source?: string;
  error?: string;
}

export const chatApi = {
  sendMessage: async (request: ChatRequest): Promise<ChatResponse> => {
    try {
      const response = await axios.post<ChatResponse>(`${API_BASE_URL}/chat`, request);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return {
          success: false,
          error: error.response?.data?.error || 'Network error occurred'
        };
      }
      return {
        success: false,
        error: 'An unexpected error occurred'
      };
    }
  }
};

