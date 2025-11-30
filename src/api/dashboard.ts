import axios from 'axios';

export const getEscalations = async () => {
  try {
    const res = await axios.get('/api/dashboard/escalations');
    return { success: true, data: res.data };
  } catch (err: any) {
    if (err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const replyEscalation = async (escalationId: number, reply: string) => {
  try {
    const res = await axios.post('/api/dashboard/reply', { escalation_id: escalationId, reply });
    return { success: true, data: res.data };
  } catch (err: any) {
    if (err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
}; 