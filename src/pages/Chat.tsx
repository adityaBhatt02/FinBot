import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Loader2, RefreshCw, AlertCircle, MessageCircle, X } from 'lucide-react';
import { chatApi } from '../api/chatApi';
import { useAuth } from '../context/AuthContext';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot' | 'agent';
  timestamp: Date;
  intent?: string;
}

interface EscalationState {
  isEscalated: boolean;
  roomId: string | null;
  agentId: number | null;
  agentName: string | null;
}

const Chat: React.FC = () => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm FinBot, your virtual banking assistant. How can I help you today?",
      sender: 'bot',
      timestamp: new Date(),
      intent: 'greeting'
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [escalationState, setEscalationState] = useState<EscalationState>({
    isEscalated: false,
    roomId: null,
    agentId: null,
    agentName: null
  });
  const [websocket, setWebsocket] = useState<WebSocket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // WebSocket connection for escalation
  useEffect(() => {
    if (escalationState.isEscalated && escalationState.roomId && user) {
      const wsUrl = `ws://localhost:8001/ws/escalation/${escalationState.roomId}?user_type=user&user_id=${user.id}`;
      
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('Connected to escalation WebSocket');
        addSystemMessage('Connected to human agent. You can now chat directly.');
      };
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'chat_message' && data.sender_type === 'agent') {
          const agentMessage: Message = {
            id: Date.now().toString(),
            text: data.message,
            sender: 'agent',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, agentMessage]);
        }
      };
      
      ws.onclose = () => {
        console.log('Disconnected from escalation WebSocket');
        addSystemMessage('Disconnected from human agent. Please refresh to reconnect.');
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        addSystemMessage('Connection error. Please try again.');
      };
      
      setWebsocket(ws);
      
      return () => {
        ws.close();
      };
    }
  }, [escalationState.isEscalated, escalationState.roomId, user]);

  const addSystemMessage = (text: string) => {
    const systemMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'bot',
      timestamp: new Date(),
      intent: 'system'
    };
    setMessages(prev => [...prev, systemMessage]);
  };

  const handleEscalation = async (message: string) => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      // Request escalation from main backend
      const response = await fetch('http://localhost:8000/escalation/request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: user.id,
          message: message
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setEscalationState({
          isEscalated: true,
          roomId: data.room_id,
          agentId: data.agent_id,
          agentName: data.agent_name
        });
        
        addSystemMessage(`Your request has been escalated to human agent ${data.agent_name}. You can now chat directly with them.`);
      } else {
        throw new Error(data.error || 'Escalation failed');
      }
    } catch (error) {
      console.error('Escalation error:', error);
      addSystemMessage('Sorry, escalation failed. Please try again later.');
    } finally {
      setIsLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading || !user) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputMessage.trim(),
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageText = inputMessage.trim();
    setInputMessage('');
    setIsLoading(true);

    // If escalated, send via WebSocket
    if (escalationState.isEscalated && websocket) {
      websocket.send(JSON.stringify({ message: messageText }));
      setIsLoading(false);
      return;
    }

    try {
      const response = await chatApi.sendMessage({
        message: messageText,
        user_id: user.id
      });

      if (response.success && response.response) {
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: response.response,
          sender: 'bot',
          timestamp: new Date(),
          intent: response.intent
        };
        setMessages(prev => [...prev, botMessage]);
        
        // Check if escalation is needed
        if (response.intent?.toLowerCase() === 'escalation' || response.response.toLowerCase().includes('escalate')) {
          handleEscalation(messageText);
        }
      } else {
        throw new Error(response.error || 'Failed to get response');
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date(),
        intent: 'error'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([
      {
        id: '1',
        text: "Hello! I'm FinBot, your virtual banking assistant. How can I help you today?",
        sender: 'bot',
        timestamp: new Date(),
        intent: 'greeting'
      }
    ]);
    // Reset escalation state
    setEscalationState({
      isEscalated: false,
      roomId: null,
      agentId: null,
      agentName: null
    });
    if (websocket) {
      websocket.close();
      setWebsocket(null);
    }
  };

  const getIntentColor = (intent?: string) => {
    switch (intent) {
      case 'PersonalFinance':
        return 'bg-blue-100 text-blue-800';
      case 'FAQ':
        return 'bg-green-100 text-green-800';
      case 'Escalation':
        return 'bg-orange-100 text-orange-800';
      case 'Investment':
        return 'bg-purple-100 text-purple-800';
      case 'system':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const disconnectFromAgent = () => {
    if (websocket) {
      websocket.close();
      setWebsocket(null);
    }
    
    setEscalationState({
      isEscalated: false,
      roomId: null,
      agentId: null,
      agentName: null
    });
    
    addSystemMessage('Disconnected from human agent. You can continue chatting with FinBot or reconnect to an agent.');
  };

  const reconnectToAgent = async () => {
    if (!user || !escalationState.roomId || !escalationState.agentId) {
      addSystemMessage('No previous escalation session found. Please start a new escalation.');
      return;
    }
    
    setIsLoading(true);
    try {
      // Reconnect to the same escalation room
      const wsUrl = `ws://localhost:8001/ws/escalation/${escalationState.roomId}?user_type=user&user_id=${user.id}`;
      
      const ws = new WebSocket(wsUrl);
      
      ws.onopen = () => {
        console.log('Reconnected to escalation WebSocket');
        setWebsocket(ws);
        setEscalationState(prev => ({ ...prev, isEscalated: true }));
        addSystemMessage('Reconnected to human agent. You can now chat directly.');
      };
      
      ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'chat_message' && data.sender_type === 'agent') {
          const agentMessage: Message = {
            id: Date.now().toString(),
            text: data.message,
            sender: 'agent',
            timestamp: new Date()
          };
          setMessages(prev => [...prev, agentMessage]);
        }
      };
      
      ws.onclose = () => {
        console.log('Disconnected from escalation WebSocket');
        addSystemMessage('Disconnected from human agent. Please try reconnecting.');
        setEscalationState(prev => ({ ...prev, isEscalated: false }));
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        addSystemMessage('Connection error. Please try again.');
        setIsLoading(false);
      };
      
    } catch (error) {
      console.error('Reconnection error:', error);
      addSystemMessage('Failed to reconnect. Please try starting a new escalation.');
    } finally {
      setIsLoading(false);
    }
  };

  const endEscalation = async () => {
    if (!escalationState.roomId) return;
    
    try {
      // Mark escalation as resolved in backend
      await fetch(`http://localhost:8000/escalation/resolve/${escalationState.roomId.replace('escalation_', '')}`, {
        method: 'POST'
      });
    } catch (error) {
      console.error('Error resolving escalation:', error);
    }
    
    // Close WebSocket and reset state
    if (websocket) {
      websocket.close();
      setWebsocket(null);
    }
    
    setEscalationState({
      isEscalated: false,
      roomId: null,
      agentId: null,
      agentName: null
    });
    
    addSystemMessage('Escalation ended. You can continue chatting with FinBot or start a new escalation if needed.');
  };

  // Show login required message if user is not authenticated
  if (!user) {
    return (
      <div className="flex flex-col h-screen bg-gray-50 items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Authentication Required</h2>
          <p className="text-gray-600 mb-4">Please log in to access the FinBot chat.</p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md">
            <p className="text-sm text-blue-800">
              <strong>Current User:</strong> Not logged in<br/>
              <strong>User ID:</strong> None<br/>
              <strong>Status:</strong> Unauthenticated
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">FinBot Chat</h1>
              <p className="text-sm text-gray-500">Your AI Banking Assistant</p>
              <div className="text-xs text-blue-600 mt-1">
                Logged in as: <strong>{user.name}</strong> (ID: {user.id})
              </div>
            </div>
          </div>
          
          {/* Escalation Status */}
          {escalationState.isEscalated && (
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg text-sm">
                <MessageCircle className="w-4 h-4 inline mr-2" />
                Connected to Agent: {escalationState.agentName}
              </div>
            </div>
          )}
          
          <button
            onClick={clearChat}
            className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Clear Chat</span>
          </button>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                message.sender === 'user' 
                  ? 'bg-blue-600 ml-3' 
                  : message.sender === 'agent'
                  ? 'bg-green-600 mr-3'
                  : 'bg-gray-600 mr-3'
              }`}>
                {message.sender === 'user' ? (
                  <User className="w-4 h-4 text-white" />
                ) : message.sender === 'agent' ? (
                  <MessageCircle className="w-4 h-4 text-white" />
                ) : (
                  <Bot className="w-4 h-4 text-white" />
                )}
              </div>

              {/* Message Content */}
              <div className={`rounded-2xl px-4 py-3 ${
                message.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : message.sender === 'agent'
                  ? 'bg-green-600 text-white'
                  : 'bg-white text-gray-900 border border-gray-200'
              }`}>
                <p className="text-sm leading-relaxed">{message.text}</p>
                
                {/* Intent Badge for Bot Messages */}
                {message.sender === 'bot' && message.intent && message.intent !== 'greeting' && message.intent !== 'error' && message.intent !== 'system' && (
                  <div className={`mt-2 inline-block px-2 py-1 rounded-full text-xs font-medium ${getIntentColor(message.intent)}`}>
                    {message.intent}
                  </div>
                )}
                
                {/* Timestamp */}
                <p className={`text-xs mt-2 ${
                  message.sender === 'user' ? 'text-blue-100' : message.sender === 'agent' ? 'text-green-100' : 'text-gray-500'
                }`}>
                  {formatTime(message.timestamp)}
                </p>
              </div>
            </div>
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="flex max-w-[80%]">
              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center flex-shrink-0 mr-3">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-white text-gray-900 border border-gray-200 rounded-2xl px-4 py-3">
                <div className="flex items-center space-x-2">
                  <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                  <span className="text-sm text-gray-500">
                    {escalationState.isEscalated ? 'Connecting to agent...' : 'FinBot is typing...'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center space-x-3">
          <input
            ref={inputRef}
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={
              escalationState.isEscalated 
                ? "Chat with human agent..." 
                : "Ask me about your finances, accounts, or banking services..."
            }
            className="flex-1 px-4 py-3 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={isLoading}
          />
          <button
            onClick={sendMessage}
            disabled={!inputMessage.trim() || isLoading}
            className="w-12 h-12 bg-blue-600 text-white rounded-full flex items-center justify-center hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        {/* Quick Actions */}
        {!escalationState.isEscalated && (
          <div className="mt-3 flex flex-wrap gap-2">
            {[
              "What's my balance?",
              "Show my recent transactions",
              "How do I apply for a loan?",
              "Investment options",
              "I need human help"
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setInputMessage(suggestion)}
                className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}
        
        {/* Escalation Status */}
        {escalationState.isEscalated && (
          <div className="mt-3 bg-green-50 border border-green-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-green-800">
                <MessageCircle className="w-4 h-4 inline mr-2" />
                Connected to human agent: <strong>{escalationState.agentName}</strong>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={disconnectFromAgent}
                  className="text-orange-600 hover:text-orange-800 text-xs px-2 py-1 border border-orange-300 rounded hover:bg-orange-50"
                >
                  Disconnect
                </button>
                <button
                  onClick={endEscalation}
                  className="text-red-600 hover:text-red-800 text-xs px-2 py-1 border border-red-300 rounded hover:bg-red-50"
                >
                  End Escalation
                </button>
              </div>
            </div>
          </div>
        )}
        
        {/* Reconnect Option (when disconnected but room exists) */}
        {!escalationState.isEscalated && escalationState.roomId && (
          <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div className="text-sm text-blue-800">
                <MessageCircle className="w-4 h-4 inline mr-2" />
                Previous escalation session available
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={reconnectToAgent}
                  className="text-blue-600 hover:text-blue-800 text-xs px-2 py-1 border border-blue-300 rounded hover:bg-blue-50"
                >
                  Reconnect to Agent
                </button>
                <button
                  onClick={endEscalation}
                  className="text-gray-600 hover:text-gray-800 text-xs px-2 py-1 border border-gray-300 rounded hover:bg-gray-50"
                >
                  End Session
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chat;
