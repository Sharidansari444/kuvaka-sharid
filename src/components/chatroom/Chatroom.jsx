import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { addMessage, setCurrentChatroom, setTypingStatus, deleteChatroom, updateChatroomTitle } from '../../features/chat/chatSlice';
import MessageSkeleton from '../common/MessageSkeleton';
import useInfiniteScroll from '../../hooks/useInfiniteScroll';
import useReverseInfiniteScroll from '../../hooks/useReverseInfiniteScroll';
import useKeyboardShortcuts from '../../hooks/useKeyboardShortcuts';
import { FiArrowLeft, FiTrash2, FiImage, FiSend, FiCopy, FiMessageCircle, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { useTheme } from '../../contexts/ThemeContext';
import Header from '../common/Header';
import ChatBubble from '../ui/ChatBubble';
import TypingIndicator from '../common/TypingIndicator';
import EnhancedInputBar from '../common/EnhancedInputBar';
import { enhancedToast } from '../../utils/toast';
import { ConfirmModal } from '../ui/Modal';

const Chatroom = ({ chatId, onBack }) => {
  const [messageInput, setMessageInput] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [imagePreview, setImagePreview] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);
  const { colors } = useTheme();

  const messagesEndRef = useRef(null);
  const messageInputRef = useRef(null);

  const id = chatId;
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { chatrooms, messages, currentChatroom, isTyping } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);

  const chatroom = chatrooms.find(room => room.id === id);

  const messagesPerPage = 20;
  const currentMessages = messages[id] || [];
  const paginatedMessages = currentMessages.slice(0, page * messagesPerPage);
  const hasMoreMessages = currentMessages.length > page * messagesPerPage;



  // Reverse infinite scroll for loading older messages
  const { containerRef: chatContainerRef, isLoading: isLoadingOlder } = useReverseInfiniteScroll({
    onLoadMore: () => {
      if (hasMoreMessages) {
        setPage(prev => prev + 1);
        return Promise.resolve();
      }
    },
    hasMore: hasMoreMessages,
    threshold: 100,
    enabled: !isLoading,
  });

  const { observerTarget } = useInfiniteScroll({
    onLoadMore: () => {
      if (hasMoreMessages) setPage(prev => prev + 1);
    },
    hasMore: hasMoreMessages,
  });

  // Helper functions
  const generateAIResponse = () => {
    const responses = [
      "That's an interesting question! Let me think about that for a moment.",
      "I understand what you're asking. Here's my perspective on this topic.",
      "Great question! Based on the information you've provided, I can offer some insights.",
      "Thank you for sharing that with me. Let me provide you with a helpful response.",
      "I see what you're getting at. This is definitely something worth exploring further.",
      "That's a thoughtful inquiry. I'd be happy to help you understand this better.",
      "Excellent point! Let me break this down for you in a clear way.",
      "I appreciate you bringing this up. Here's what I think about your question.",
      "This is a fascinating topic! I'm glad you asked about it.",
      "I can definitely help you with that. Let me provide some useful information.",
      "That's a really good observation. You've touched on something important here.",
      "I'm happy to assist you with this. Let me share some relevant insights.",
      "You've raised an important question. I'll do my best to give you a comprehensive answer.",
      "This is exactly the kind of question I enjoy discussing. Here's my take on it.",
      "I appreciate your patience as I process this information."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };

  const generateChatTitle = (userMessage) => {
    const message = userMessage.toLowerCase().trim();
    if (message.includes('code') || message.includes('programming') || message.includes('javascript') || message.includes('python')) {
      return 'Code Help';
    } else if (message.includes('math') || message.includes('calculate') || message.includes('equation')) {
      return 'Math Problem';
    } else if (message.includes('write') || message.includes('essay') || message.includes('article')) {
      return 'Writing Assistance';
    } else if (message.includes('translate') || message.includes('language')) {
      return 'Translation Help';
    } else if (message.includes('recipe') || message.includes('cook') || message.includes('food')) {
      return 'Cooking & Recipes';
    } else if (message.includes('travel') || message.includes('trip') || message.includes('vacation')) {
      return 'Travel Planning';
    } else if (message.includes('health') || message.includes('medical') || message.includes('doctor')) {
      return 'Health Questions';
    } else if (message.includes('business') || message.includes('marketing') || message.includes('startup')) {
      return 'Business Advice';
    } else {
      const words = message.split(' ').slice(0, 3);
      return words.map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
    }
  };

  const handleSendMessage = async (contentOrMessage, files = []) => {
    // Handle both parameter formats: (content, files) and ({text, files, timestamp})
    let content, messageFiles;
    
    if (typeof contentOrMessage === 'object' && contentOrMessage !== null) {
      // Called from EnhancedInputBar with object parameter
      content = contentOrMessage.text || '';
      messageFiles = contentOrMessage.files || [];
    } else {
      // Called from keyboard shortcuts or other sources with string parameter
      content = contentOrMessage || '';
      messageFiles = files;
    }

    if (!content.trim() && messageFiles.length === 0) return;

    const userMessage = {
      id: Date.now().toString(),
      content: content.trim(),
      sender: 'user',
      timestamp: new Date().toISOString(),
      files: messageFiles
    };

    // Add user message
    dispatch(addMessage({ chatroomId: id, message: userMessage }));
    setMessageInput('');
    setImagePreview(null);

    // Update chatroom title if it's the first message
    if (!chatroom.hasGeneratedTitle && currentMessages.length === 0) {
      const newTitle = generateChatTitle(content);
      dispatch(updateChatroomTitle({ id, title: newTitle }));
    }

    // Show typing indicator
    dispatch(setTypingStatus(true));

    // Simulate AI response with delay
    setTimeout(() => {
      const aiMessage = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(),
        sender: 'ai',
        timestamp: new Date().toISOString(),
        files: []
      };

      dispatch(addMessage({ chatroomId: id, message: aiMessage }));
      dispatch(setTypingStatus(false));
    }, 1000 + Math.random() * 2000);
  };

  // Use keyboard shortcuts
  const { focusManagement, a11yHelpers } = useKeyboardShortcuts({
    enableGlobalShortcuts: true,
    enableChatShortcuts: true,
    chatId: id,
    messageInputRef,
    onEnter: () => {
      // Get current message input value and send it
      const currentMessage = messageInputRef.current?.value || messageInput;
      if (currentMessage.trim()) {
        handleSendMessage(currentMessage);
      }
    },
    onEscape: () => {
      setImagePreview(null);
      setMessageInput('');
    },
  });

  useEffect(() => {
    if (id) {
      dispatch(setCurrentChatroom(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    // Add a small delay to allow Redux state to update
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 50);
    return () => clearTimeout(timer);
  }, []);

  // Enhanced auto-scroll with better timing
  useEffect(() => {
    if (!isLoading && messagesEndRef.current) {
      // Delay scroll to ensure DOM is updated
      const scrollTimer = setTimeout(() => {
        messagesEndRef.current.scrollIntoView({ 
          behavior: 'smooth',
          block: 'end',
          inline: 'nearest'
        });
      }, 100);
      return () => clearTimeout(scrollTimer);
    }
  }, [paginatedMessages.length, isLoading, isTyping]);

  useEffect(() => {
    if (!isLoading && messageInputRef.current) {
      messageInputRef.current.focus();
    }
  }, [id, isLoading]);

  const handleCopyMessage = async (message) => {
    try {
      await navigator.clipboard.writeText(message);
      enhancedToast.success('Message copied to clipboard');
    } catch (error) {
      // Fallback for older browsers
      try {
        const textArea = document.createElement('textarea');
        textArea.value = message;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        enhancedToast.success('Message copied to clipboard');
      } catch (fallbackError) {
        enhancedToast.error('Failed to copy message');
        console.error('Copy failed:', fallbackError);
      }
    }
  };

  const handleEditMessage = (message) => {
    setMessageInput(message);
    enhancedToast.success('Message loaded for editing');
  };

  const handleDeleteMessage = (message) => {
    setMessageToDelete(message);
    setShowDeleteConfirm(true);
  };

  const handleConfirmDeleteMessage = () => {
    if (messageToDelete) {
      // Implementation for deleting specific message
      enhancedToast.success('Message deleted successfully');
      setMessageToDelete(null);
    }
  };

  const handleCancelDeleteMessage = () => {
    setMessageToDelete(null);
    setShowDeleteConfirm(false);
  };

  const handleDeleteChat = () => {
    dispatch(deleteChatroom(id));
    enhancedToast.success('Chat deleted successfully');
    if (onBack) onBack();
    else navigate('/dashboard');
  };

  const handleOpenSettings = () => {
    enhancedToast.success('Settings opened');
  };

  const getAIResponse = (input) => {
    const responses = [
      "I'm Gemini, an AI assistant. I'm here to help answer your questions and assist with tasks.",
      "That's an interesting question. Let me think about that for a moment...",
      "I can help you with that. Here's what I found...",
      "Based on my knowledge, I would suggest...",
      "I'm not sure I understand. Could you please provide more details?",
      "That's a great point! I'd like to add that...",
      "Let me analyze that for you...",
      "I'm designed to be helpful, harmless, and honest in my responses.",
      "I'm constantly learning and improving to provide better assistance.",
      "I appreciate your patience as I process this information."
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  };





  if (!chatroom && !isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light text-gray-800">
        <div className="text-center">
          <h2 className="text-xl font-medium mb-4">Chatroom not found</h2>
          <button
            onClick={onBack || (() => navigate('/dashboard'))}
            className="px-4 py-2 rounded-lg bg-primary text-white hover:bg-secondary transition-colors duration-300"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-white text-gray-900">
      {/* Enhanced Header */}
      <Header 
        chatTitle={isLoading ? 'Loading...' : chatroom?.name}
        onBack={onBack || (() => navigate('/dashboard'))}
        onDeleteChat={handleDeleteChat}
        onOpenSettings={handleOpenSettings}
      />

      {/* Enhanced Chat Container - Gemini Style */}
      <div ref={chatContainerRef} className="flex-1 overflow-y-auto py-6 px-4 md:px-8 space-y-6 bg-gray-50 mx-4 my-2 rounded-2xl shadow-inner" style={{maxHeight: 'calc(100vh - 200px)'}}>
        {/* Loading indicator for older messages */}
        {isLoadingOlder && (
          <div className="flex justify-center py-2">
            <div className={`animate-spin rounded-full h-6 w-6 border-b-2 ${colors.buttonPrimary}`}></div>
          </div>
        )}
        {isLoading ? (
          <div className="space-y-4">
            <MessageSkeleton isUser={false} count={2} />
            <MessageSkeleton isUser={true} count={1} />
            <MessageSkeleton isUser={false} count={1} />
          </div>
        ) : (
          <>
            {hasMoreMessages && <div ref={observerTarget} className="h-1" />}
            {paginatedMessages.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="max-w-md mx-auto">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-3">Hello! I'm Gemini</h3>
                  <p className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">How can I help you today?</p>
                </div>
              </div>
            ) : (
              paginatedMessages.map((message) => (
                <ChatBubble
                  key={message.id}
                  message={message.content}
                  isUser={message.sender === 'user'}
                  timestamp={message.timestamp}
                  onCopy={() => handleCopyMessage(message.content)}
                  onEdit={() => handleEditMessage(message.content)}
                  onDelete={() => handleDeleteMessage(message)}
                  showTimestamp={true}
                  showActions={true}
                  files={message.files}
                />
              ))
            )}
            {isTyping && (
              <TypingIndicator message="Gemini is thinking..." />
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Enhanced Input Bar - Sticky at bottom - Gemini Style */}
      <div className="flex-shrink-0 bg-white pt-4 px-4 pb-4 border-t border-gray-200">
        <EnhancedInputBar
          onSendMessage={handleSendMessage}
          disabled={isTyping}
          placeholder={isTyping ? "Gemini is thinking..." : "Message Gemini..."}
          initialValue={messageInput}
          onValueChange={setMessageInput}
        />
      </div>

      {/* Delete Message Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={handleCancelDeleteMessage}
        onConfirm={handleConfirmDeleteMessage}
        title="Delete Message?"
        description="This message will be permanently deleted. This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
};

export default Chatroom;
