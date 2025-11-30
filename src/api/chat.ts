import axios from 'axios';

export const sendMessage = async (message: string, userId: number | string) => {
  try {
    const res = await axios.post('/chat', { message, user_id: Number(userId) });
    return { success: true, data: res.data };
  } catch (err: any) {
    if (err.response && err.response.data && err.response.data.error) {
      return { success: false, error: err.response.data.error };
    }
    if (err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
}; 