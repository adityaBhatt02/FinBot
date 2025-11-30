import { useState } from 'react';
import { ChatResponse, Transaction, SpendingAnalysis, Escalation } from '../types';
import { sendMessage } from '../api/chat';
import { getBalance, getTransactions, addTransaction, editTransaction, deleteTransaction, getSpendingAnalysis, updateBalance } from '../api/finance';
import { getEscalations, replyEscalation } from '../api/dashboard';
// If you have escalateToAgent, import it from the correct file
// import { escalateToAgent } from '../api/escalation';

export const useApi = () => {
  const [loading, setLoading] = useState(false);

  const sendMessageApi = async (message: string, userId: string): Promise<ChatResponse> => {
    setLoading(true);
    try {
      const result = await sendMessage(message, Number(userId));
      if (!result.success) throw new Error(result.error);
      return result.data;
    } finally {
      setLoading(false);
    }
  };

  const getBalanceApi = async (userId: string): Promise<{ balance: number }> => {
    const result = await getBalance(Number(userId));
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  const getTransactionsApi = async (userId: string): Promise<{ transactions: Transaction[] }> => {
    const result = await getTransactions(Number(userId));
    if (!result.success) throw new Error(result.error);
    // Always return as { transactions: [...] }
    if (Array.isArray(result.data)) {
      return { transactions: result.data };
    }
    return { transactions: result.data.transactions || [] };
  };

  const addTransactionApi = async (userId: string, transaction: Omit<Transaction, 'id'>): Promise<{ status: string }> => {
    const result = await addTransaction(Number(userId), transaction);
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  const updateTransactionApi = async (txId: string, transaction: Omit<Transaction, 'id'>): Promise<{ status: string }> => {
    // Only send the fields the backend expects
    const payload = {
      amount: transaction.amount,
      description: transaction.description,
      category: transaction.category,
      date: transaction.date,
    };
    const result = await editTransaction(Number(txId), payload);
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  const deleteTransactionApi = async (txId: string): Promise<{ status: string }> => {
    const result = await deleteTransaction(Number(txId));
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  const getSpendingAnalysisApi = async (userId: string): Promise<SpendingAnalysis> => {
    const result = await getSpendingAnalysis(Number(userId));
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  // If you have escalateToAgent, implement and use it here
  // const escalateToAgentApi = ...

  const getEscalationsApi = async (): Promise<Escalation[]> => {
    const result = await getEscalations();
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  const replyToEscalationApi = async (escalationId: string, reply: string): Promise<{ status: string }> => {
    const result = await replyEscalation(Number(escalationId), reply);
    if (!result.success) throw new Error(result.error);
    return result.data;
  };

  return {
    loading,
    sendMessage: sendMessageApi,
    getBalance: getBalanceApi,
    getTransactions: getTransactionsApi,
    addTransactionApi,
    updateTransactionApi,
    deleteTransactionApi,
    getSpendingAnalysis: getSpendingAnalysisApi,
    // escalateToAgent: escalateToAgentApi,
    getEscalations: getEscalationsApi,
    replyToEscalation: replyToEscalationApi,
    updateBalance,
  };
};