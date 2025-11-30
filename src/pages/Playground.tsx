import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

interface Transaction {
  id: number;
  user_id: number;
  amount: number;
  description: string;
  category: string;
  type: string;
  date: string;
}

interface UserProfile {
  id: number;
  email: string;
  name: string;
  balance: number;
  user_type: string;
}

interface GeminiResponse {
  success: boolean;
  response?: string;
  error?: string;
}

const Playground: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [geminiResponse, setGeminiResponse] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState(false);
  
  // Financial context fields
  const [salary, setSalary] = useState<number>(0);
  const [loanAmount, setLoanAmount] = useState<number>(0);
  const [loanInterest, setLoanInterest] = useState<number>(0);
  const [savingsGoal, setSavingsGoal] = useState<number>(0);
  const [monthlyExpenses, setMonthlyExpenses] = useState<number>(0);
  
  // User query
  const [userQuery, setUserQuery] = useState<string>('');

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      console.log('Fetching user data for:', user?.email);
      
      // Fetch user profile
      const profileResponse = await fetch(`http://localhost:8000/user/profile?email=${user?.email}`);
      console.log('Profile response status:', profileResponse.status);
      
      if (profileResponse.ok) {
        const profile = await profileResponse.json();
        console.log('User profile loaded:', profile);
        setUserProfile(profile);
        
        // Fetch transactions
        const txResponse = await fetch(`http://localhost:8000/api/transactions?user_id=${profile.id}`);
        console.log('Transactions response status:', txResponse.status);
        
        if (txResponse.ok) {
          const txData = await txResponse.json();
          console.log('Transactions loaded:', txData);
          setTransactions(txData.transactions || []);
        } else {
          console.error('Failed to fetch transactions:', txResponse.status, txResponse.statusText);
          toast.error(`Failed to load transactions: ${txResponse.status}`);
        }
      } else {
        console.error('Failed to fetch profile:', profileResponse.status, profileResponse.statusText);
        toast.error(`Failed to load profile: ${profileResponse.status}`);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
      toast.error('Failed to load user data');
    } finally {
      setLoading(false);
    }
  };

  const generateGeminiResponse = async () => {
    if (!userQuery.trim()) {
      toast.warning('Please enter a question first');
      return;
    }

    try {
      setIsGenerating(true);
      
      // Prepare context data
      const contextData = {
        user_query: userQuery,
        user_profile: userProfile,
        financial_context: {
          salary,
          loan_amount: loanAmount,
          loan_interest: loanInterest,
          savings_goal: savingsGoal,
          monthly_expenses: monthlyExpenses
        },
        transactions: transactions.slice(-10), // Last 10 transactions for context
        current_balance: userProfile?.balance || 0
      };

      const response = await fetch('http://localhost:8000/api/playground/gemini', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(contextData),
      });

      if (response.ok) {
        const data: GeminiResponse = await response.json();
        if (data.success && data.response) {
          setGeminiResponse(data.response);
          toast.success('AI response generated successfully!');
        } else {
          toast.error(data.error || 'Failed to generate response');
        }
      } else {
        toast.error('Failed to connect to AI service');
      }
    } catch (error) {
      console.error('Error generating Gemini response:', error);
      toast.error('Failed to generate AI response');
    } finally {
      setIsGenerating(false);
    }
  };

  const calculateMonthlyExpenses = () => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    return transactions
      .filter(tx => tx.type === 'expense' && new Date(tx.date) >= thirtyDaysAgo)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  };

  const calculateMonthlyIncome = () => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    
    return transactions
      .filter(tx => tx.type === 'income' && new Date(tx.date) >= thirtyDaysAgo)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  };

  const getCategoryBreakdown = () => {
    const breakdown = transactions
      .filter(tx => tx.type === 'expense')
      .reduce((acc, tx) => {
        acc[tx.category] = (acc[tx.category] || 0) + Math.abs(tx.amount);
        return acc;
      }, {} as Record<string, number>);
    
    return Object.entries(breakdown)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5);
  };

  const getIncomeBreakdown = () => {
    const breakdown = transactions
      .filter(tx => tx.type === 'income')
      .reduce((acc, tx) => {
        acc[tx.category] = (acc[tx.category] || 0) + Math.abs(tx.amount);
        return acc;
      }, {} as Record<string, number>);
    
    return Object.entries(breakdown)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 3);
  };

  const formatGeminiResponse = (response: string) => {
    // Clean the response and format it properly
    const cleanedResponse = response.replace(/[^\w\s.,!?\-]/g, '');
    
    // Split into paragraphs and format
    const paragraphs = cleanedResponse.split('\n').filter(p => p.trim());
    
    return (
      <div className="space-y-6">
        {paragraphs.map((paragraph, index) => {
          const trimmed = paragraph.trim();
          
          // Check if it's a bullet point (starts with common bullet indicators)
          if (trimmed.match(/^[-•*]\s/)) {
            return (
              <div key={index} className="flex items-start gap-3 pl-4">
                <span className="text-blue-600 font-bold mt-1 text-lg">•</span>
                <span className="flex-1 text-gray-800">{trimmed.replace(/^[-•*]\s/, '')}</span>
              </div>
            );
          }
          
          // Check if it's a numbered list item
          if (trimmed.match(/^\d+\.\s/)) {
            const number = trimmed.match(/^(\d+)\.\s/)?.[1];
            const content = trimmed.replace(/^\d+\.\s/, '');
            return (
              <div key={index} className="flex items-start gap-3 pl-4">
                <span className="text-blue-600 font-bold mt-1 min-w-[24px] text-lg">{number}.</span>
                <span className="flex-1 text-gray-800">{content}</span>
              </div>
            );
          }
          
          // Check if it's a header (all caps or starts with common header patterns)
          if (trimmed.match(/^[A-Z\s]{3,}$/) || trimmed.match(/^[A-Z][a-z]+:/)) {
            return (
              <h4 key={index} className="text-xl font-bold text-gray-900 border-b-2 border-blue-300 pb-3 mb-4 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-2 rounded-lg">
                {trimmed}
              </h4>
            );
          }
          
          // Regular paragraph
          return (
            <p key={index} className="leading-relaxed text-gray-800 text-base">
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your financial playground...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                 {/* Header */}
         <div className="mb-8 text-center">
           <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
             Financial Playground
           </h1>
           <p className="mt-3 text-lg text-gray-600 font-medium">
             Explore your financial data and get AI-powered insights from Gemini
           </p>
         </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Financial Context & Settings */}
          <div className="lg:col-span-1 space-y-6">
                         {/* User Profile Card */}
             <div className="bg-white rounded-lg shadow p-6">
               <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                 <span className="w-2 h-2 bg-indigo-500 rounded-full"></span>
                 Your Profile
               </h3>
               <div className="space-y-4">
                 <div className="py-2 border-b border-gray-100">
                   <label className="block text-sm font-medium text-gray-600 mb-1">Name</label>
                   <p className="text-lg font-semibold text-gray-900">{userProfile?.name || 'Loading...'}</p>
                 </div>
                                   <div className="py-2">
                    <label className="block text-sm font-medium text-gray-600 mb-1">Current Balance</label>
                    <p className={`text-3xl font-bold ${userProfile?.balance && userProfile.balance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      ${userProfile?.balance?.toFixed(2) || '0.00'}
                    </p>
                    <div className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${
                      userProfile?.balance && userProfile.balance >= 0 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {userProfile?.balance && userProfile.balance >= 0 ? 'Positive Balance' : 'Negative Balance'}
                    </div>
                  </div>
               </div>
             </div>

                                                   {/* Financial Context Settings */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  Financial Context
                </h3>
                
                {/* Income Section - Money Coming In */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-green-700 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                    Income Sources (Money Coming In)
                  </h4>
                  <div className="space-y-3 pl-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Salary</label>
                      <input
                        type="number"
                        value={salary}
                        onChange={(e) => setSalary(Number(e.target.value))}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 text-gray-900 font-medium"
                        placeholder="5000"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Other Income</label>
                      <input
                        type="number"
                        value={0}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 text-gray-900 font-medium"
                        placeholder="1000"
                        disabled
                      />
                      <p className="text-xs text-gray-500 mt-1">Coming soon: Add multiple income sources</p>
                    </div>
                  </div>
                </div>
                
                {/* Debt & Liabilities Section */}
                <div className="mb-6">
                  <h4 className="text-sm font-semibold text-red-700 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                    Debt & Liabilities (Money Going Out)
                  </h4>
                  <div className="space-y-3 pl-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Loan Amount</label>
                      <input
                        type="number"
                        value={loanAmount}
                        onChange={(e) => setLoanAmount(Number(e.target.value))}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-gray-900 font-medium"
                        placeholder="25000"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Loan Interest Rate (%)</label>
                      <input
                        type="number"
                        value={loanInterest}
                        onChange={(e) => setLoanInterest(Number(e.target.value))}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-gray-900 font-medium"
                        placeholder="5.5"
                        step="0.1"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Expenses</label>
                      <input
                        type="number"
                        value={monthlyExpenses}
                        onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 text-gray-900 font-medium"
                        placeholder="2000"
                      />
                    </div>
                  </div>
                </div>
                
                {/* Goals & Planning Section */}
                <div>
                  <h4 className="text-sm font-semibold text-blue-700 mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Goals & Planning
                  </h4>
                  <div className="space-y-3 pl-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Savings Goal</label>
                      <input
                        type="number"
                        value={savingsGoal}
                        onChange={(e) => setSavingsGoal(Number(e.target.value))}
                        className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-gray-900 font-medium"
                        placeholder="10000"
                      />
                    </div>
                  </div>
                </div>
              </div>

                                      {/* Financial Summary */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                  Financial Summary
                </h3>
                               <div className="space-y-4">
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">30-day Income</span>
                    <span className="font-bold text-green-600 text-lg">
                      +${calculateMonthlyIncome().toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">30-day Expenses</span>
                    <span className="font-bold text-red-600 text-lg">
                      -${calculateMonthlyExpenses().toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">Net Cash Flow</span>
                    <span className={`font-bold text-lg ${
                      calculateMonthlyIncome() - calculateMonthlyExpenses() >= 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {calculateMonthlyIncome() - calculateMonthlyExpenses() >= 0 ? '+' : ''}${(calculateMonthlyIncome() - calculateMonthlyExpenses()).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-gray-100">
                    <span className="text-gray-600 font-medium">Total Transactions</span>
                    <span className="font-bold text-blue-600 text-lg">{transactions.length}</span>
                  </div>
                  <div className="flex justify-between items-center py-2">
                    <span className="text-gray-600 font-medium">Top Category</span>
                    <span className="font-bold text-gray-900">
                      {getCategoryBreakdown()[0]?.[0] || 'None'}
                    </span>
                  </div>
                </div>
             </div>
          </div>

          {/* Right Column - AI Interaction & Results */}
          <div className="lg:col-span-2 space-y-6">
                         {/* AI Query Section */}
             <div className="bg-white rounded-lg shadow p-6">
               <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                 <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                 Ask Gemini AI
               </h3>
               <div className="space-y-4">
                 <div>
                   <label className="block text-sm font-medium text-gray-700 mb-2">
                     What would you like to know about your finances?
                   </label>
                   <textarea
                     value={userQuery}
                     onChange={(e) => setUserQuery(e.target.value)}
                     rows={4}
                     className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-orange-500 focus:ring-orange-500 text-gray-900 font-medium resize-none"
                     placeholder="How can I save more money? What's my spending pattern? Should I pay off my loan early?"
                   />
                 </div>
                 
                 <div className="flex justify-end">
                   <button
                     onClick={generateGeminiResponse}
                     disabled={isGenerating || !userQuery.trim()}
                     className="px-8 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-lg hover:from-orange-600 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 font-medium shadow-lg transition-all duration-200"
                   >
                     {isGenerating ? (
                       <>
                         <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                         <span>Generating...</span>
                       </>
                     ) : (
                       <span>Ask Gemini</span>
                     )}
                   </button>
                 </div>
               </div>
             </div>

                                                   {/* AI Response */}
              {(geminiResponse || isGenerating) && (
                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    Gemini AI Response
                  </h3>
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-8 border border-blue-100 shadow-inner">
                    {isGenerating ? (
                      <div className="text-center py-12">
                        <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-600 mx-auto mb-4"></div>
                        <p className="text-lg text-gray-700 font-medium">Analyzing your financial data...</p>
                        <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
                      </div>
                    ) : (
                      <div className="prose prose-lg max-w-none">
                        {formatGeminiResponse(geminiResponse)}
                      </div>
                    )}
                  </div>
                </div>
              )}

                                      {/* Transaction Summary */}
              <div className="bg-white rounded-lg shadow p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                  Transaction Summary
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Income Summary */}
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <h4 className="text-sm font-semibold text-green-800 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      Income Sources
                    </h4>
                    <div className="space-y-2">
                      {getIncomeBreakdown().map(([category, amount]) => (
                        <div key={category} className="flex justify-between items-center">
                          <span className="text-sm text-green-700">{category}</span>
                          <span className="text-sm font-semibold text-green-800">+${amount.toFixed(2)}</span>
                        </div>
                      ))}
                      {getIncomeBreakdown().length === 0 && (
                        <p className="text-sm text-green-600 italic">No income transactions yet</p>
                      )}
                    </div>
                  </div>
                  
                  {/* Expense Summary */}
                  <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                    <h4 className="text-sm font-semibold text-red-800 mb-3 flex items-center gap-2">
                      <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                      Expense Categories
                    </h4>
                    <div className="space-y-2">
                      {getCategoryBreakdown().map(([category, amount]) => (
                        <div key={category} className="flex justify-between items-center">
                          <span className="text-sm text-red-700">{category}</span>
                          <span className="text-sm font-semibold text-red-800">-${amount.toFixed(2)}</span>
                        </div>
                      ))}
                      {getCategoryBreakdown().length === 0 && (
                        <p className="text-sm text-red-600 italic">No expense transactions yet</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Recent Transactions */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                  Recent Transactions
                </h3>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {transactions.slice(-10).map((transaction) => (
                      <tr key={transaction.id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(transaction.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {transaction.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {transaction.category}
                          </span>
                        </td>
                        <td className={`px-6 py-4 whitespace-nowrap text-sm font-medium ${
                          transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'income' ? '+' : '-'}${Math.abs(transaction.amount).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            transaction.type === 'income' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {transaction.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Playground;
