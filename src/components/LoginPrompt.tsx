import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, User } from 'lucide-react';
import LoginModal from './LoginModal';

const LoginPrompt = () => {
  const [showLoginModal, setShowLoginModal] = useState(false);

  return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center max-w-md mx-auto px-4"
      >
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Lock className="w-10 h-10 text-red-600" />
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-4">Access Required</h2>
        <p className="text-gray-300 mb-8">
          Please sign in to access your financial dashboard and manage your transactions.
        </p>
        
        <button
          onClick={() => setShowLoginModal(true)}
          className="bg-gradient-to-r from-red-600 to-red-700 text-white px-8 py-3 rounded-lg font-semibold hover:from-red-700 hover:to-red-800 transition-all duration-200 flex items-center space-x-2 mx-auto"
        >
          <User className="w-5 h-5" />
          <span>Sign In</span>
        </button>
      </motion.div>

      <LoginModal isOpen={showLoginModal} onClose={() => setShowLoginModal(false)} />
    </div>
  );
};

export default LoginPrompt;