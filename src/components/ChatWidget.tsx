import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Minimize2, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useApi } from '../hooks/useApi';
import ChatMessage from './ChatMessage';
import QuickActions from './QuickActions';
import { Message } from '../types';

// 🌐 Extend Window type for SpeechRecognition support
// Remove the global window interface extension for webkitSpeechRecognition and SpeechRecognition
// Remove SpeechRecognitionType type

// Minimal local type extension for SpeechRecognition (scoped to this file only)
interface LocalWindowWithSpeechRecognition extends Window {
  SpeechRecognition?: typeof SpeechRecognition;
  webkitSpeechRecognition?: typeof SpeechRecognition;
}

// Minimal local type declarations for SpeechRecognition and SpeechRecognitionEvent if not present
// These are sufficient for this file and do not pollute global types
// eslint-disable-next-line @typescript-eslint/no-unused-vars
declare class SpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: Event) => void) | null;
  onend: ((event: Event) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
// eslint-disable-next-line @typescript-eslint/no-unused-vars
interface SpeechRecognitionEvent extends Event {
  results: {
    0: {
      0: {
        transcript: string;
      }
    }
  };
}

const ChatWidget = () => {
  const { user } = useAuth();
  const api = useApi();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Hello! I'm FinBot, your AI financial assistant. I can help you with account inquiries, market insights, budget planning, and more. How can I assist you today?",
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [handsFreeMode, setHandsFreeMode] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const isBotSpeaking = useRef(false);
  const listenTimeout = useRef<number | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (overrideText?: string) => {
    const textToSend = overrideText !== undefined ? overrideText : inputText;
    if (!textToSend.trim() || !user) return;

    setInputText('');
    setIsTyping(true);

    try {
      const response = await api.sendMessage(textToSend, String(user.id));
      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), text: textToSend, sender: 'user', timestamp: new Date() },
        { id: (Date.now() + 1).toString(), text: response.response || 'Sorry, no response from server.', sender: 'bot', timestamp: new Date() }
      ]);
      setIsTyping(false);
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    catch (error: any) {
      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), text: textToSend, sender: 'user', timestamp: new Date() },
        { id: (Date.now() + 1).toString(), text: (error?.message || 'Sorry, something went wrong.'), sender: 'bot', timestamp: new Date() }
      ]);
      setIsTyping(false);
    }
  };

  const handleVoiceInput = () => {
    const win = window as LocalWindowWithSpeechRecognition;
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      alert('Voice recognition not supported in this browser.');
      return;
    }
    const recognition = new SpeechRecognitionCtor();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const transcript = event.results[0][0].transcript;
      handleSendMessage(transcript);
    };
    recognition.onerror = () => { };
    recognition.onend = () => { };
    recognition.start();
  };

  const handleReadAloud = () => {
    const lastBotMsg = [...messages].reverse().find(m => m.sender === 'bot');
    if (lastBotMsg && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new window.SpeechSynthesisUtterance(lastBotMsg.text);
      window.speechSynthesis.speak(utter);
    }
  };

  // Start listening for user input
  const startListening = () => {
    console.log('startListening: called');
    const win = window as LocalWindowWithSpeechRecognition;
    const SpeechRecognitionCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      console.log('startListening: SpeechRecognition not available');
      return;
    }
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
    }
    const recognition = new SpeechRecognitionCtor();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (recognition as any).onstart = () => { console.log('recognition.onstart'); };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (recognition as any).onend = () => { console.log('recognition.onend'); };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (recognition as any).onerror = (e: any) => { console.log('recognition.onerror', e); };
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      console.log('recognition.onresult');
      const transcript = event.results[0][0].transcript;
      setIsTyping(true);
      handleSendMessage(transcript);
    };
    recognition.start();
  };

  // Stop listening
  const stopListening = () => {
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch { /* ignore */ }
    }
  };

  // Speak out the bot message, then listen after delay
  const speakOut = (text: string) => {
    if (!('speechSynthesis' in window)) {
      console.log('TTS not available in window');
      return;
    }
    if (!text || typeof text !== 'string') {
      console.log('TTS: No text to speak');
      return;
    }
    if (window.speechSynthesis.speaking) {
      console.log('TTS: Already speaking, cancelling');
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(true);
    setIsMuted(false);
    const utter = new window.SpeechSynthesisUtterance(text);
    console.log('TTS: Attempting to speak:', text);
    utter.onstart = () => {
      console.log('TTS: onstart');
      isBotSpeaking.current = true;
      stopListening();
    };
    utter.onend = () => {
      console.log('TTS: onend');
      setIsSpeaking(false);
      isBotSpeaking.current = false;
      if (handsFreeMode && !isMuted) {
        if (listenTimeout.current) clearTimeout(listenTimeout.current);
        listenTimeout.current = window.setTimeout(() => {
          console.log('TTS: calling startListening after delay');
          startListening();
        }, HANDS_FREE_LISTEN_DELAY_MS);
      }
    };
    utter.onerror = (e) => {
      console.log('TTS: onerror', e);
      setIsSpeaking(false);
      isBotSpeaking.current = false;
      if (handsFreeMode && !isMuted) {
        if (listenTimeout.current) clearTimeout(listenTimeout.current);
        listenTimeout.current = window.setTimeout(() => {
          console.log('TTS: calling startListening after delay (onerror)');
          startListening();
        }, HANDS_FREE_LISTEN_DELAY_MS);
      }
    };
    window.speechSynthesis.speak(utter);
  };

  // Track the last spoken bot message to avoid redundant TTS
  const lastSpokenBotMsgRef = useRef<string | null>(null);

  // When handsFreeMode is enabled or a new bot message arrives, speak it (once)
  useEffect(() => {
    if (!handsFreeMode) return;
    if (messages.length === 0) return;
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.sender === 'bot' && lastMsg.text !== lastSpokenBotMsgRef.current) {
      lastSpokenBotMsgRef.current = lastMsg.text;
      speakOut(lastMsg.text);
    }
    if (!handsFreeMode) {
      lastSpokenBotMsgRef.current = null;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, handsFreeMode]);

  // When user is typing or bot is speaking, stop listening
  useEffect(() => {
    if (isTyping || isSpeaking) {
      stopListening();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTyping, isSpeaking]);

  // Add a delay constant for hands-free mode
  const HANDS_FREE_LISTEN_DELAY_MS = 1000;

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) recognitionRef.current.abort();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      if (listenTimeout.current) clearTimeout(listenTimeout.current);
    };
  }, []);

  // When handsFreeMode is turned off, clean up
  useEffect(() => {
    if (!handsFreeMode) {
      stopListening();
      setIsMuted(false);
      setIsSpeaking(false);
      if (listenTimeout.current) clearTimeout(listenTimeout.current);
      lastSpokenBotMsgRef.current = null;
    }
  }, [handsFreeMode]);

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsMuted(true);
      if (handsFreeMode) {
        setTimeout(() => startListening(), 500);
      }
    }
  };

  const handleQuickAction = (action: string) => {
    if (action === 'Please read the last response out loud') {
      handleReadAloud();
      return;
    }
    if (action === 'Enable voice input mode') {
      handleVoiceInput();
      return;
    }
    handleSendMessage(action);
  };

  if (!user) return null;

  return (
    <>
      {/* Chat Toggle FAB (only show if not handsFreeMode or chat is open) */}
      {(!handsFreeMode || isOpen) && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`fixed bottom-6 right-6 w-16 h-16 rounded-full shadow-lg transition-all duration-300 z-50 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-red-400 ${
            isOpen
              ? 'bg-red-600 hover:bg-red-700'
              : 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800'
          }`}
          title={isOpen ? 'Close Chat' : 'Open Chat'}
          aria-label={isOpen ? 'Close Chat' : 'Open Chat'}
        >
          {isOpen ? (
            <X className="w-7 h-7 text-white mx-auto" />
          ) : (
            <Bot className="w-7 h-7 text-white mx-auto" />
          )}
        </button>
      )}

      {/* Hands-Free FAB (always show when chat is closed or handsFreeMode is active) */}
      {!isOpen && (
        handsFreeMode ? (
          <button
            onClick={() => { setHandsFreeMode(false); setIsOpen(false); }}
            className="fixed bottom-6 right-24 w-16 h-16 rounded-full shadow-lg transition-all duration-300 z-50 flex items-center justify-center bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 focus:outline-none focus:ring-2 focus:ring-green-400"
            title="Stop Hands-Free Mode"
            aria-label="Stop Hands-Free Mode"
          >
            <X className="w-7 h-7 text-white mx-auto" />
          </button>
        ) : (
          <button
            onClick={() => { setHandsFreeMode(true); setIsOpen(true); }}
            className="fixed bottom-6 right-24 w-16 h-16 rounded-full shadow-lg transition-all duration-300 z-50 flex items-center justify-center bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 focus:outline-none focus:ring-2 focus:ring-red-400"
            title="Start Hands-Free Mode"
            aria-label="Start Hands-Free Mode"
          >
            <span className="text-white text-2xl">🎤</span>
          </button>
        )
      )}

      {/* Chat Widget */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-80 h-[500px] bg-gray-900 rounded-2xl shadow-2xl border border-red-600 z-40 flex flex-col"
          >
            {/* Header with actions */}
            <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-4 rounded-t-2xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold">FinBot</h3>
                  <p className="text-xs opacity-80">Online • AI Assistant</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                {/* Hands-Free Toggle */}
                <button
                  onClick={() => setHandsFreeMode(h => !h)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-green-400 ${
                    handsFreeMode ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-700 hover:bg-gray-800'
                  }`}
                  title="Toggle Hands-Free Mode"
                  aria-label="Toggle Hands-Free Mode"
                >
                  <span className="text-white text-lg">🎤</span>
                </button>
                {/* Mute/Stop Button */}
                {handsFreeMode && isSpeaking && (
                  <button
                    onClick={stopSpeaking}
                    className="w-10 h-10 rounded-full flex items-center justify-center bg-yellow-600 hover:bg-yellow-700 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    title="Mute/Stop Voice Response"
                    aria-label="Mute/Stop Voice Response"
                  >
                    <span className="text-white text-lg">🔇</span>
                  </button>
                )}
                {/* Minimize Button */}
                <button
                  onClick={() => setIsOpen(false)}
                  className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-white hover:bg-opacity-20 transition-colors focus:outline-none focus:ring-2 focus:ring-red-400"
                  title="Minimize Chat"
                  aria-label="Minimize Chat"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 h-80 bg-gray-950 rounded-b-2xl">
              {messages.map((message) => (
                <ChatMessage key={message.id} message={message} />
              ))}
              {isTyping && (
                <div className="flex items-center space-x-2 text-gray-500 mt-4">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0.1s' }}
                    ></div>
                    <div
                      className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: '0.2s' }}
                    ></div>
                  </div>
                  <span className="text-sm">FinBot is typing...</span>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <QuickActions onActionClick={handleQuickAction} />

            {/* Input Area */}
            <div className="p-4 border-t border-gray-700 bg-gray-950 rounded-b-2xl">
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask about your finances..."
                  className="flex-1 bg-gray-800 border border-gray-600 text-white rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent placeholder-gray-400"
                />
                <button
                  onClick={() => handleSendMessage()}
                  disabled={!inputText.trim()}
                  className="bg-red-600 text-white p-2 rounded-full hover:bg-red-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  aria-label="Send Message"
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;
