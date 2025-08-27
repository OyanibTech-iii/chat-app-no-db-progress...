import React from 'react';
import { motion } from 'framer-motion';
import { ChatMessage } from '../types/chat';

interface MessageBubbleProps {
  message: ChatMessage;
  isOwnMessage: boolean;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isOwnMessage }) => {
  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString();
    }
  };

  if (message.isSystem) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex justify-center my-4"
      >
        <div className="bg-gradient-to-r from-ocean-100 to-blue-100 border border-ocean-200 rounded-full px-4 py-2">
          <span className="text-sm text-ocean-700 font-medium">
            {message.message}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`max-w-xs lg:max-w-md ${isOwnMessage ? 'order-2' : 'order-1'}`}>
        {!isOwnMessage && (
          <div className="text-xs text-gray-500 mb-1 font-medium">
            {message.username}
          </div>
        )}
        
        <div className={`chat-bubble ${isOwnMessage ? 'sent' : 'received'}`}>
          <div className="text-sm leading-relaxed">
            {message.message}
          </div>
          <div className={`text-xs mt-2 ${isOwnMessage ? 'text-ocean-100' : 'text-gray-400'}`}>
            {formatTime(message.timestamp)}
          </div>
        </div>
      </div>
      
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center mx-2 ${isOwnMessage ? 'order-1' : 'order-2'}`}>
        {isOwnMessage ? (
          <div className="w-8 h-8 bg-gradient-to-br from-coral-400 to-coral-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-medium">
              {message.username.charAt(0).toUpperCase()}
            </span>
          </div>
        ) : (
          <div className="w-8 h-8 bg-gradient-to-br from-ocean-400 to-ocean-600 rounded-full flex items-center justify-center">
            <span className="text-white text-xs font-medium">
              {message.username.charAt(0).toUpperCase()}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MessageBubble;
