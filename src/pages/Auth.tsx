import React, { useState } from 'react';
import SignupForm from '../components/auth/SignupForm';
import LoginForm from '../components/auth/LoginForm';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);

  const handleSwitchToSignup = () => {
    setIsLogin(false);
  };

  const handleSwitchToLogin = () => {
    setIsLogin(true);
  };

  const handleSuccess = () => {
    // Form submitted successfully, could show success message
    console.log('Form submitted successfully');
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Chatbot System
          </h1>
          <p className="text-gray-600">
            {isLogin ? 'Sign in to your account' : 'Create a new account'}
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          {isLogin ? (
            <LoginForm
              onSuccess={handleSuccess}
              onSwitchToSignup={handleSwitchToSignup}
            />
          ) : (
            <SignupForm
              onSuccess={handleSuccess}
              onSwitchToLogin={handleSwitchToLogin}
            />
          )}
        </div>

        {/* Footer */}
        <div className="text-center text-sm text-gray-500">
          <p>Secure authentication for users and human agents</p>
        </div>
      </div>
    </div>
  );
};

export default Auth;


