import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, TrendingUp, PieChart, CreditCard, Bot } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Hero = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      // This will be handled by the login modal in the navbar
      document.querySelector('[data-login-trigger]')?.click();
    }
  };

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <Bot className="w-16 h-16 text-red-600 mr-4" />
            <h1 className="text-5xl font-bold text-white">
              Meet <span className="text-red-600">FinBot</span>
            </h1>
          </div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
            Your intelligent financial assistant powered by advanced AI. Get instant support for banking, 
            investments, and financial planning with enterprise-grade security.
          </p>
          <button
            onClick={handleGetStarted}
            className="bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-4 rounded-xl font-semibold hover:from-red-700 hover:to-red-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            <TrendingUp className="w-5 h-5 inline mr-2" />
            {user ? 'Go to Dashboard' : 'Get Started'}
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-16">
          <div className="bg-gray-900 border border-red-600 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-6">
              <TrendingUp className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-4">Market Insights</h3>
            <p className="text-gray-300">Get real-time market data, analysis, and personalized investment recommendations.</p>
          </div>

          <div className="bg-gray-900 border border-red-600 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-6">
              <PieChart className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-4">Budget Planning</h3>
            <p className="text-gray-300">Smart budgeting tools and expense tracking to help you achieve your financial goals.</p>
          </div>

          <div className="bg-gray-900 border border-red-600 rounded-2xl p-8 shadow-lg hover:shadow-xl transition-shadow duration-300">
            <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center mb-6">
              <CreditCard className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="text-xl font-semibold text-white mb-4">Account Management</h3>
            <p className="text-gray-300">Manage your accounts, transactions, and get instant support for all banking needs.</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;