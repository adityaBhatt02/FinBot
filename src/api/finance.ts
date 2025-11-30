import axios from 'axios';

type TransactionPayload = {
  amount: number;
  description?: string;
  category: string;
  type?: string;
  date: string;
};

export const getBalance = async (userId: number) => {
  try {
    const res = await axios.get(`/api/balance?user_id=${userId}`);
    return { success: true, data: res.data };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const getTransactions = async (userId: number) => {
  try {
    const res = await axios.get(`/api/transactions?user_id=${userId}`);
    return { success: true, data: res.data.transactions };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const addTransaction = async (userId: number, tx: TransactionPayload) => {
  try {
    const payload = {
      user_id: userId,
      amount: tx.amount,
      description: tx.description,
      category: tx.category,
      type: tx.type || 'expense',
      date: tx.date,
    };
    const res = await axios.post('/api/transactions', payload);
    return { success: true, data: res.data };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const editTransaction = async (txId: number, tx: TransactionPayload) => {
  try {
    const res = await axios.put(`/api/transactions/${txId}`, tx);
    return { success: true, data: res.data };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const deleteTransaction = async (txId: number) => {
  try {
    const res = await axios.delete(`/api/transactions/${txId}`);
    return { success: true, data: res.data };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const getSpendingAnalysis = async (userId: number) => {
  try {
    const res = await axios.get(`/api/spending-analysis?user_id=${userId}`);
    return { success: true, data: res.data };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
};

export const updateBalance = async (userId: number, balance: number) => {
  try {
    const res = await axios.patch('/api/balance', { user_id: userId, balance });
    return { success: true, data: res.data };
  } catch (err: unknown) {
    if (axios.isAxiosError(err) && err.response && err.response.data && err.response.data.detail) {
      return { success: false, error: err.response.data.detail };
    }
    return { success: false, error: 'Network or server error' };
  }
}; 