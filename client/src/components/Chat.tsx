import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Users, Wifi, WifiOff, Smile, Paperclip, Image } from 'lucide-react';
import { ChatMessage, User } from '../types/chat';
import { AblyChatService } from '../services/ablyChat';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import EmojiPicker from './EmojiPicker';
import UserPanel from './UserPanel';
import WelcomeMessage from './WelcomeMessage';

interface ChatProps {
  apiKey: string;
}

const Chat: React.FC<ChatProps> = ({ apiKey }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentMessage, setCurrentMessage] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatServiceRef = useRef<AblyChatService | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeChat();
    return () => {
      if (chatServiceRef.current) {
        chatServiceRef.current.disconnect();
      }
    };
  }, []);

  const initializeChat = async () => {
    try {
      const chatService = new AblyChatService(apiKey);
      chatServiceRef.current = chatService;

      // Set up event listeners
      chatService.onMessage((message) => {
        setMessages(prev => [...prev, message]);
      });

      chatService.onConnectionChange((connected) => {
        setIsConnected(connected);
      });

      // Connect to the chat room
      await chatService.connectToRoom();

      // Set initial user
      const username = localStorage.getItem('username') || `OceanUser${Math.floor(Math.random() * 1000)}`;
      setCurrentUser({
        id: Math.random().toString(),
        username,
        isTyping: false,
        joinTime: new Date().toISOString(),
      });

      // Add welcome message
      const welcomeMessage: ChatMessage = {
        id: 'welcome',
        username: 'System',
        message: 'Welcome to PacifiChetChat! 🌊 Dive into the ocean of conversations.',
        timestamp: new Date().toISOString(),
        isSystem: true,
      };
      setMessages([welcomeMessage]);

    } catch (error) {
      console.error('Failed to initialize chat:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!currentMessage.trim() || !chatServiceRef.current) return;

    try {
      await chatServiceRef.current.sendMessage(currentMessage);
      setCurrentMessage('');
      setIsTyping(false);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleTyping = () => {
    if (!isTyping) {
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);
  };

  const handleEmojiSelect = (emoji: string) => {
    setCurrentMessage(prev => prev + emoji);
    setShowEmojiPicker(false);
  };

  const updateUsername = async (newUsername: string) => {
    if (!chatServiceRef.current || !currentUser) return;

    try {
      await chatServiceRef.current.updateUsername(newUsername);
      setCurrentUser(prev => prev ? { ...prev, username: newUsername } : null);
      localStorage.setItem('username', newUsername);
    } catch (error) {
      console.error('Failed to update username:', error);
    }
  };

  return (
    <div className="min-h-screen gradient-bg">
      {/* Header */}
      <motion.header 
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="glass-effect border-b border-white/20"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-3">
              <motion.div 
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-12 h-12 bg-gradient-to-br from-ocean-500 to-ocean-600 rounded-full flex items-center justify-center"
              >
                <span className="text-2xl">🌊</span>
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-ocean-800">PacifiChetChat</h1>
                <p className="text-sm text-ocean-600">Dive into conversations</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-ocean-600">
                <Users className="w-4 h-4" />
                <span>{onlineCount} online</span>
              </div>
              <div className="flex items-center space-x-2">
                {isConnected ? (
                  <Wifi className="w-4 h-4 text-green-500" />
                ) : (
                  <WifiOff className="w-4 h-4 text-red-500" />
                )}
                <span className="text-xs text-gray-500">
                  {isConnected ? 'Connected' : 'Disconnected'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Chat Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Chat Messages */}
          <div className="lg:col-span-3">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="glass-effect rounded-2xl shadow-xl overflow-hidden"
            >
              {/* Chat Header */}
              <div className="bg-gradient-to-r from-ocean-500 to-ocean-600 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                    <h2 className="text-white font-semibold">Ocean Chat Room</h2>
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div className="h-96 overflow-y-auto p-6 bg-gradient-to-b from-gray-50 to-white">
                <AnimatePresence>
                  {messages.length === 0 ? (
                    <WelcomeMessage />
                  ) : (
                    messages.map((message, index) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <MessageBubble 
                          message={message} 
                          isOwnMessage={message.username === currentUser?.username}
                        />
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
                
                {isTyping && <TypingIndicator />}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <div className="border-t border-gray-200 p-6 bg-white">
                <div className="flex space-x-4">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={currentMessage}
                      onChange={(e) => {
                        setCurrentMessage(e.target.value);
                        handleTyping();
                      }}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message here..."
                      className="input-field pr-20"
                      maxLength={500}
                    />
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
                      <span className="text-xs text-gray-400">
                        {currentMessage.length}/500
                      </span>
                      <button
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        className="text-ocean-500 hover:text-ocean-600 transition-colors p-1"
                      >
                        <Smile className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!currentMessage.trim() || !isConnected}
                    className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Send</span>
                  </button>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center justify-between mt-4">
                  <div className="flex items-center space-x-4">
                    <button className="text-ocean-600 hover:text-ocean-700 transition-colors text-sm flex items-center space-x-1">
                      <Image className="w-4 h-4" />
                      <span>Image</span>
                    </button>
                    <button className="text-ocean-600 hover:text-ocean-700 transition-colors text-sm flex items-center space-x-1">
                      <Paperclip className="w-4 h-4" />
                      <span>File</span>
                    </button>
                  </div>
                  <div className="text-xs text-gray-400">
                    Press Enter to send, Shift+Enter for new line
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* User Panel */}
          <div className="lg:col-span-1">
            <UserPanel 
              currentUser={currentUser}
              users={users}
              onUpdateUsername={updateUsername}
            />
          </div>
        </div>
      </main>

      {/* Emoji Picker */}
      <AnimatePresence>
        {showEmojiPicker && (
          <EmojiPicker onSelect={handleEmojiSelect} onClose={() => setShowEmojiPicker(false)} />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chat;
