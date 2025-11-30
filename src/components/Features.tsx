import React from 'react';
import { Shield, Zap, Globe, Users, Clock, Lock, Bot } from 'lucide-react';

const Features = () => {
  const features = [
    {
      icon: Shield,
      title: 'Enterprise Security',
      description: 'Bank-grade encryption and security protocols protect your financial data.',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Zap,
      title: 'Instant Responses',
      description: 'Get immediate answers to your financial questions 24/7.',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Globe,
      title: 'Multi-Language',
      description: 'Support for multiple languages and regional financial regulations.',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Users,
      title: 'Personalized Experience',
      description: 'Tailored recommendations based on your financial profile and goals.',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Clock,
      title: '24/7 Availability',
      description: 'Round-the-clock support for all your financial needs and emergencies.',
      color: 'bg-red-100 text-red-600'
    },
    {
      icon: Lock,
      title: 'Privacy First',
      description: 'Your financial information is never stored or shared without consent.',
      color: 'bg-red-100 text-red-600'
    }
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-black">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-black mb-4"></h2>
          <h2 className="text-4xl font-bold text-white mb-4">
            Why Choose FinBot?
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Built for modern financial institutions with cutting-edge AI technology and uncompromising security.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="group bg-gray-900 hover:bg-gray-800 border border-red-600 rounded-2xl p-6 transition-colors duration-200 shadow-md hover:shadow-lg">
              <div className={`w-12 h-12 ${feature.color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200`}>
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
              <p className="text-gray-300">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;