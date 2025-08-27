import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Edit, Users, Crown } from 'lucide-react';
import { User as UserType } from '../types/chat';

interface UserPanelProps {
  currentUser: UserType | null;
  users: UserType[];
  onUpdateUsername: (username: string) => void;
}

const UserPanel: React.FC<UserPanelProps> = ({ currentUser, users, onUpdateUsername }) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');

  const handleUpdateUsername = () => {
    if (newUsername.trim()) {
      onUpdateUsername(newUsername.trim());
      setShowEditModal(false);
      setNewUsername('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Current User Card */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        className="glass-effect rounded-2xl p-6"
      >
        <div className="flex items-center space-x-4 mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-coral-400 to-coral-600 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-800">
              {currentUser?.username || 'Anonymous User'}
            </h3>
            <p className="text-sm text-gray-500">Online</p>
          </div>
          <button
            onClick={() => setShowEditModal(true)}
            className="text-ocean-500 hover:text-ocean-600 transition-colors p-2"
          >
            <Edit className="w-4 h-4" />
          </button>
        </div>
        
        <div className="text-xs text-gray-400">
          Joined: {currentUser?.joinTime ? new Date(currentUser.joinTime).toLocaleDateString() : 'Just now'}
        </div>
      </motion.div>

      {/* Online Users */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-effect rounded-2xl p-6"
      >
        <div className="flex items-center space-x-2 mb-4">
          <Users className="w-5 h-5 text-ocean-500" />
          <h3 className="font-semibold text-gray-800">Online Users</h3>
          <span className="bg-ocean-100 text-ocean-700 text-xs px-2 py-1 rounded-full">
            {users.length}
          </span>
        </div>
        
        <div className="space-y-3">
          {users.length === 0 ? (
            <p className="text-sm text-gray-500 text-center py-4">
              No other users online
            </p>
          ) : (
            users.map((user, index) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-ocean-400 to-ocean-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium text-gray-800">
                      {user.username}
                    </span>
                    {user.username === currentUser?.username && (
                      <Crown className="w-3 h-3 text-yellow-500" />
                    )}
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    <span className="text-xs text-gray-500">Online</span>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Edit Username Modal */}
      <AnimatePresence>
        {showEditModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
            onClick={() => setShowEditModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl p-6 max-w-md w-full mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Change Your Name
              </h3>
              
              <input
                type="text"
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                placeholder="Enter your new name"
                className="input-field mb-4"
                maxLength={20}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleUpdateUsername();
                  }
                }}
              />
              
              <div className="flex space-x-3">
                <button
                  onClick={handleUpdateUsername}
                  className="btn-primary flex-1"
                >
                  Save
                </button>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="btn-secondary flex-1"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserPanel;
