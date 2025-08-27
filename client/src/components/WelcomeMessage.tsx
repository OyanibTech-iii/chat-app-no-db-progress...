import React from 'react';
import { motion } from 'framer-motion';

const WelcomeMessage: React.FC = () => {
  const welcomeMessages = [
    "🌊 Welcome to the ocean of conversations!",
    "🐠 Dive deep into meaningful discussions",
    "🏖️ Make new friends in our chat community",
    "☀️ Share your thoughts and ideas freely",
    "🌙 Connect with people from around the world"
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-12"
    >
      <motion.div
        animate={{ 
          rotate: [0, 10, -10, 0],
          scale: [1, 1.05, 1]
        }}
        transition={{ 
          duration: 3, 
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="w-20 h-20 bg-gradient-to-br from-ocean-400 to-ocean-600 rounded-full flex items-center justify-center mx-auto mb-6"
      >
        <span className="text-3xl">🌊</span>
      </motion.div>
      
      <motion.h3
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-2xl font-bold text-ocean-800 mb-3"
      >
        Welcome to PacifiChetChat!
      </motion.h3>
      
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="text-ocean-600 mb-8 max-w-md mx-auto"
      >
        Start chatting with others in the ocean of conversations. 
        Share your thoughts, make new friends, and enjoy the beautiful community!
      </motion.p>
      
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="space-y-2"
      >
        {welcomeMessages.map((message, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8 + index * 0.1 }}
            className="text-sm text-ocean-500 italic"
          >
            {message}
          </motion.div>
        ))}
      </motion.div>
      
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.2 }}
        className="mt-8 p-4 bg-gradient-to-r from-ocean-50 to-blue-50 rounded-xl border border-ocean-100"
      >
        <p className="text-xs text-ocean-600">
          💡 <strong>Tip:</strong> Type your message below and press Enter to start chatting!
        </p>
      </motion.div>
    </motion.div>
  );
};

export default WelcomeMessage;
