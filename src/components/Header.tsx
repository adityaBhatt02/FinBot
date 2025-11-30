import React from 'react';
import { Bot, Shield, Award } from 'lucide-react';

const Header = () => {
  return (
    <header className="bg-black shadow-lg border-b border-red-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">FinBot</h1>
              <p className="text-xs text-red-400">by GeekyGods</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2 text-sm text-white">
              <Shield className="w-4 h-4 text-red-500" />
              <span>Bank-Grade Security</span>
            </div>
            <div className="flex items-center space-x-2 text-sm text-white">
              <Award className="w-4 h-4 text-red-500" />
              <span>AiroThon 2025</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;