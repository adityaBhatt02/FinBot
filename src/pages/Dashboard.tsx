import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, DollarSign, TrendingUp, PieChart, Edit, Trash2, Pencil } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import { Transaction } from '../types';
import TransactionModal from '../components/TransactionModal';
import LoginPrompt from '../components/LoginPrompt';
import CountUp from 'react-countup';

const Dashboard = () => {
  const { user } = useAuth();
  const api = useApi();
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [spendingChart, setSpendingChart] = useState<string>('');
  const [categories, setCategories] = useState<Record<string, number>>({});
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [spendingTotal, setSpendingTotal] = useState<number>(0);
  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [newBalance, setNewBalance] = useState<string>('');

  // Remove useCallback, define as normal function
  const loadDashboardData = async () => {
    if (!user) return;
    try {
      setLoading(true);
      setError(null);
      const balanceResult = await api.getBalance(user.id);
      const transactionsResult = await api.getTransactions(user.id);
      const spendingResult = await api.getSpendingAnalysis(user.id);
      setBalance(Number(balanceResult.balance) || 0);
      setSpendingTotal(
        typeof (balanceResult as any)?.spending_total === 'number'
          ? (balanceResult as any).spending_total
          : 0
      );
      setTransactions(transactionsResult.transactions);
      setSpendingChart(spendingResult.chart);
      setCategories(spendingResult.categories);
    } catch (error) {
      setError('Failed to load dashboard data: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const handleAddTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    if (!user) return;
    try {
      await api.addTransactionApi(user.id, transaction);
      await loadDashboardData();
      setShowTransactionModal(false);
    } catch (error) {
      setError('Failed to add transaction: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleEditTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    if (!user || !editingTransaction) return;
    try {
      await api.updateTransactionApi(editingTransaction.id, transaction);
      await loadDashboardData();
      setEditingTransaction(null);
      setShowTransactionModal(false);
    } catch (error) {
      setError('Failed to update transaction: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const handleDeleteTransaction = async (txId: string) => {
    if (!user) return;
    try {
      await api.deleteTransactionApi(txId);
      await loadDashboardData();
    } catch (error) {
      setError('Failed to delete transaction: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  const openEditModal = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setShowTransactionModal(true);
  };

  const closeModal = () => {
    setShowTransactionModal(false);
    setEditingTransaction(null);
  };

  // Update balance handler
  const handleUpdateBalance = async () => {
    if (!user) return;
    const parsed = Number(newBalance);
    if (isNaN(parsed)) {
      setError('Please enter a valid number for balance.');
      return;
    }
    try {
      await api.updateBalance(user.id, parsed);
      setShowBalanceModal(false);
      setNewBalance('');
      await loadDashboardData();
    } catch (error) {
      setError('Failed to update balance: ' + (error instanceof Error ? error.message : String(error)));
    }
  };

  if (!user) {
    return <LoginPrompt />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-red-500 text-xl">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black py-8 relative overflow-hidden">
      <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 800 600"><circle cx="400" cy="300" r="300" fill="url(#grad)" /><defs><radialGradient id="grad" cx="0.5" cy="0.5" r="0.5"><stop offset="0%" stopColor="#ff1744" /><stop offset="100%" stopColor="#000" stopOpacity="0" /></radialGradient></defs></svg>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-3xl font-bold text-white mb-8">Financial Dashboard</h1>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {/* Current Balance Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(255,0,64,0.15), 0 1.5px 8px 0 rgba(0,0,0,0.12)' }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-br from-red-700 via-gray-900 to-black border border-red-600 rounded-2xl p-6 shadow-lg relative"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Current Balance</p>
                  <p className="text-2xl font-bold text-white">
                    <CountUp end={Number(balance) || 0} duration={1.2} separator="," decimals={2} prefix="$" />
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-red-600" />
                </div>
              </div>
              <button
                onClick={() => { setShowBalanceModal(true); setNewBalance(balance.toString()); }}
                className="absolute top-4 right-4 bg-gray-800 hover:bg-red-600 text-white rounded-full p-2 shadow focus:outline-none focus:ring-2 focus:ring-red-400"
                title="Edit Balance"
                aria-label="Edit Balance"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </motion.div>

            {/* Total Spends This Month Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
              whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(255,0,64,0.15), 0 1.5px 8px 0 rgba(0,0,0,0.12)' }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-br from-pink-700 via-gray-900 to-black border border-pink-400 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Total Spends This Month</p>
                  <p className="text-2xl font-bold text-white">
                    <CountUp end={Number(spendingTotal) || 0} duration={1.2} separator="," decimals={2} prefix="$" />
                  </p>
                </div>
                <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-pink-600" />
                </div>
              </div>
            </motion.div>

            {/* Total Transactions Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
              whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(255,0,64,0.15), 0 1.5px 8px 0 rgba(0,0,0,0.12)' }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-br from-gray-800 via-gray-900 to-black border border-gray-600 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Total Transactions</p>
                  <p className="text-2xl font-bold text-white">
                    <CountUp end={Number(transactions.length) || 0} duration={1.2} separator="," decimals={0} />
                  </p>
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-gray-600" />
                </div>
              </div>
            </motion.div>

            {/* Categories Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 }}
              whileHover={{ scale: 1.04, boxShadow: '0 8px 32px 0 rgba(255,0,64,0.15), 0 1.5px 8px 0 rgba(0,0,0,0.12)' }}
              whileTap={{ scale: 0.98 }}
              className="bg-gradient-to-br from-red-900 via-gray-900 to-black border border-red-800 rounded-2xl p-6 shadow-lg"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-300 text-sm">Categories</p>
                  <p className="text-2xl font-bold text-white">
                    <CountUp end={Number(Object.keys(categories).length) || 0} duration={1.2} separator="," decimals={0} />
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-200 rounded-xl flex items-center justify-center">
                  <PieChart className="w-6 h-6 text-red-800" />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Spending Analysis */}
          {spendingChart && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.02, boxShadow: '0 8px 32px 0 rgba(255,0,64,0.15), 0 1.5px 8px 0 rgba(0,0,0,0.12)' }}
              className="bg-gray-900 border border-red-600 rounded-2xl p-6 mb-8 shadow-xl"
              style={{
                boxShadow: '0 8px 32px 0 rgba(255,0,64,0.15), 0 1.5px 8px 0 rgba(0,0,0,0.12)'
              }}
            >
              <h2 className="text-xl font-bold text-white mb-4">Spending Analysis</h2>
              <div className="flex justify-center">
                <img
                  src={`data:image/png;base64,${spendingChart}`}
                  alt="Spending Analysis Chart"
                  className="max-w-full h-auto rounded-lg shadow-lg"
                  style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '1rem' }}
                />
              </div>
            </motion.div>
          )}

          {/* Transactions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gray-900 border border-red-600 rounded-2xl p-6"
          >
            <div className="flex flex-col md:flex-row items-center justify-between mb-6 gap-4 md:gap-0">
              <h2 className="text-xl font-bold text-white">Recent Transactions</h2>
              <button
                onClick={() => { setEditingTransaction(null); setShowTransactionModal(true); }}
                className="flex items-center bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm"
              >
                <Plus className="w-4 h-4 mr-2" /> Add Transaction
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-700">
                    <th className="text-left text-gray-400 font-medium py-3">Date</th>
                    <th className="text-left text-gray-400 font-medium py-3">Description</th>
                    <th className="text-left text-gray-400 font-medium py-3">Category</th>
                    <th className="text-right text-gray-400 font-medium py-3">Amount</th>
                    <th className="text-right text-gray-400 font-medium py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction) => (
                    <tr key={transaction.id} className="border-b border-gray-800">
                      <td className="py-3 text-gray-300">
                        {new Date(transaction.date).toLocaleDateString()}
                      </td>
                      <td className="py-3 text-white">{transaction.description}</td>
                      <td className="py-3">
                        <span className="bg-red-100 text-red-600 px-2 py-1 rounded-full text-xs">
                          {transaction.category}
                        </span>
                      </td>
                      <td className={`py-3 text-right font-medium ${
                        transaction.amount >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                        ${Math.abs(transaction.amount).toLocaleString()}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => openEditModal(transaction)}
                            className="p-1 text-gray-400 hover:text-white hover:bg-gray-800 rounded"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteTransaction(transaction.id)}
                            className="p-1 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {transactions.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-400">No transactions found. Add your first transaction to get started!</p>
              </div>
            )}
          </motion.div>
          {showTransactionModal && (
            <TransactionModal
              isOpen={showTransactionModal}
              onClose={closeModal}
              onSubmit={editingTransaction ? handleEditTransaction : handleAddTransaction}
              transaction={editingTransaction}
            />
          )}

          {/* Edit Balance Modal */}
          {showBalanceModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60">
              <div className="bg-gray-900 rounded-2xl p-8 shadow-2xl border border-red-600 w-full max-w-sm">
                <h3 className="text-lg font-bold text-white mb-4">Update Balance</h3>
                <input
                  type="number"
                  value={newBalance}
                  onChange={e => setNewBalance(String(e.target.value))}
                  className="w-full bg-gray-800 border border-gray-600 text-white rounded-lg px-4 py-2 mb-4 focus:outline-none focus:ring-2 focus:ring-red-500"
                  placeholder="Enter new balance"
                />
                <div className="flex justify-end space-x-2">
                  <button
                    onClick={() => setShowBalanceModal(false)}
                    className="px-4 py-2 rounded-lg bg-gray-700 text-white hover:bg-gray-800"
                  >Cancel</button>
                  <button
                    onClick={handleUpdateBalance}
                    className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700"
                  >Update</button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;