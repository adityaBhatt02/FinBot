import React from 'react';
import { Bot, Github, Linkedin, Mail } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-black text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-red-600 to-red-700 rounded-xl">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold">FinBot</h3>
                <p className="text-sm text-red-400">by Airo Digital Labs</p>
              </div>
            </div>
            <p className="text-gray-300 mb-4 max-w-md">
              Advanced AI-powered financial assistant designed for modern banking institutions. 
              Providing secure, intelligent, and personalized financial guidance.
            </p>
            <div className="flex items-center space-x-2 text-sm">
              <span className="text-red-500">●</span>
              <span className="text-gray-300">Built for AiroThon 2025</span>
            </div>
          </div>

          {/* Team */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-red-500">Team GeekyGods</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">PA</span>
                </div>
                <div>
                  <p className="text-white font-medium">Priyanshu Aggarwala</p>
                  <p className="text-gray-400 text-xs">Developer</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-bold">SS</span>
                </div>
                <div>
                  <p className="text-white font-medium">Satyam Sakral</p>
                  <p className="text-gray-400 text-xs">Developer</p>
                </div>
              </div>
            </div>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-red-500">Connect</h4>
            <div className="space-y-3">
              <a href="#" className="flex items-center space-x-2 text-gray-300 hover:text-red-500 transition-colors">
                <Github className="w-4 h-4" />
                <span className="text-sm">GitHub</span>
              </a>
              <a href="#" className="flex items-center space-x-2 text-gray-300 hover:text-red-500 transition-colors">
                <Linkedin className="w-4 h-4" />
                <span className="text-sm">LinkedIn</span>
              </a>
              <a href="#" className="flex items-center space-x-2 text-gray-300 hover:text-red-500 transition-colors">
                <Mail className="w-4 h-4" />
                <span className="text-sm">Contact</span>
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2025 FinBot by Team GeekyGods. Created for AiroThon 2025.
            </p>
            <div className="flex items-center space-x-4 mt-4 md:mt-0">
              <span className="text-gray-400 text-sm">Powered by</span>
              <span className="text-red-500 font-semibold">Airo Digital Labs</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;