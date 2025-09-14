import React, { useState } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { useDispatch } from 'react-redux';
import { deleteChatroom } from '../../features/chat/chatSlice';
import { enhancedToast } from '../../utils/toast';
import { ConfirmModal } from '../ui/Modal';

// Icons

const TrashIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const SettingsIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const DotsIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
  </svg>
);

const Header = ({ chatTitle = "New Chat", onDeleteChat, onOpenSettings }) => {
  const { colors } = useTheme();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const dispatch = useDispatch();

  const handleDeleteChat = () => {
    setShowDeleteConfirm(true);
    setShowDropdown(false);
  };

  const handleConfirmDelete = () => {
    if (onDeleteChat) onDeleteChat();
    enhancedToast.success('Chat deleted successfully');
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const handleSettings = () => {
    if (onOpenSettings) onOpenSettings();
    setShowDropdown(false);
  };

  const generateChatTitle = (messages) => {
    if (!messages || messages.length === 0) return "New Chat";
    
    const firstUserMessage = messages.find(msg => msg.sender === 'user');
    if (firstUserMessage) {
      const title = firstUserMessage.content.slice(0, 30);
      return title.length < firstUserMessage.content.length ? `${title}...` : title;
    }
    
    return "New Chat";
  };

  return (
    <header className={`sticky top-0 z-40 ${colors.secondary} ${colors.border} border-b backdrop-blur-sm bg-opacity-95`}>
      <div className="flex items-center justify-between px-4 py-3 max-w-4xl mx-auto">
        {/* Left side - Chat Title */}
        <div className="flex items-center space-x-3 flex-1 min-w-0">
          <div className="flex-shrink-0">
            <div className={`w-8 h-8 rounded-full ${colors.buttonPrimary} flex items-center justify-center`}>
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className={`text-lg font-semibold ${colors.textPrimary} truncate`}>
              Gemini
            </h1>
            <p className={`text-sm ${colors.textSecondary}`}>
              Google AI
            </p>
          </div>
        </div>

        {/* Right side - Actions */}
        <div className="flex items-center space-x-2">
          {/* More Actions Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className={`p-2 rounded-lg ${colors.hover} ${colors.textSecondary} hover:${colors.textPrimary} transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50`}
              title="More options"
            >
              <DotsIcon />
            </button>

            {/* Dropdown Menu */}
            {showDropdown && (
              <>
                {/* Backdrop */}
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowDropdown(false)}
                />
                
                {/* Dropdown Content */}
                <div className={`absolute right-0 top-full mt-2 w-48 ${colors.secondary} ${colors.border} border rounded-lg ${colors.shadow} z-20`}>
                  <div className="py-1">
                    <button
                      onClick={handleSettings}
                      className={`w-full px-4 py-2 text-left flex items-center space-x-3 ${colors.textSecondary} ${colors.hover} hover:${colors.textPrimary} transition-colors duration-150`}
                    >
                      <SettingsIcon />
                      <span>Settings</span>
                    </button>
                    
                    <div className={`border-t ${colors.borderLight} my-1`}></div>
                    
                    <button
                      onClick={handleDeleteChat}
                      className="w-full px-4 py-2 text-left flex items-center space-x-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-150"
                    >
                      <TrashIcon />
                      <span>Delete Chat</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Chat?"
        description="This chat will be permanently deleted. This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </header>
  );
};

export default Header;