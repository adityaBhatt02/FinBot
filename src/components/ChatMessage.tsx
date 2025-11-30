import React from 'react';
import { Bot, User } from 'lucide-react';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isBot = message.sender === 'bot';

  let displayTime: string;
  if (message.timestamp instanceof Date) {
    displayTime = message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } else {
    displayTime = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  return (
    <div className={`flex mb-4 ${isBot ? 'justify-start' : 'justify-end'}`}>
      <div className={`flex max-w-xs lg:max-w-md ${isBot ? 'flex-row' : 'flex-row-reverse'}`}>
        {/* Avatar */}
        <div className={`flex-shrink-0 ${isBot ? 'mr-3' : 'ml-3'}`}>
          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isBot ? 'bg-red-100' : 'bg-gray-100'
          }`}>
            {isBot ? (
              <Bot className="w-4 h-4 text-red-600" />
            ) : (
              <User className="w-4 h-4 text-gray-600" />
            )}
          </div>
        </div>

        {/* Message */}
        <div className={`px-4 py-3 rounded-2xl ${
          isBot 
            ? 'bg-gray-800 text-white border border-gray-700' 
            : 'bg-gradient-to-r from-red-600 to-red-700 text-white'
        }`}>
          <p className="text-sm leading-relaxed">{message.text}</p>
          <p className={`text-xs mt-1 ${
            isBot ? 'text-gray-400' : 'text-red-100'
          }`}>
            {displayTime}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;