import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose }) => {
  const emojis = [
    '😊', '😂', '❤️', '👍', '🎉', '🔥', '✨', '🌊',
    '🐠', '🏖️', '☀️', '🌙', '🍕', '☕', '🎵', '🎮',
    '😍', '🤔', '😎', '🥳', '😴', '🤗', '🤫', '🤐',
    '😇', '🤠', '👻', '🤖', '👽', '👾', '🤡', '👹'
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Choose an emoji</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="grid grid-cols-8 gap-2">
          {emojis.map((emoji, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onSelect(emoji)}
              className="text-2xl hover:bg-gray-100 rounded-lg p-2 transition-colors"
            >
              {emoji}
            </motion.button>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default EmojiPicker;
