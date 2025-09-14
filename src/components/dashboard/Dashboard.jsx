import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../features/auth/authSlice';
import { addChatroom, deleteChatroom, setCurrentChatroom, setSearchQuery } from '../../features/chat/chatSlice';
import ChatroomSkeleton from '../common/ChatroomSkeleton';
import useDebounce from '../../hooks/useDebounce';
import { useChatPersistence } from '../../hooks/useChatPersistence';
import useKeyboardShortcuts from '../../hooks/useKeyboardShortcuts';
import Chatroom from '../chatroom/Chatroom';
import { ConfirmModal } from '../ui/Modal';
import { FiLogOut, FiPlus, FiSearch, FiX, FiTrash2, FiMessageCircle, FiMenu, FiDownload, FiUpload, FiSettings } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { enhancedToast } from '../../utils/toast';
import { useTheme } from '../../contexts/ThemeContext';

const Dashboard = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [selectedChatId, setSelectedChatId] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [chatToDelete, setChatToDelete] = useState(null);
  const debouncedSearchTerm = useDebounce(searchInput, 300);
  const searchInputRef = useRef(null);
  const { colors } = useTheme();
  
  const navigate = useNavigate();
  const { id: chatIdFromUrl } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { chatrooms, searchQuery, searchHistory } = useSelector((state) => state.chat);
  
  // Use chat persistence hook
  const {
    autoBackupEnabled,
    exportToFile,
    importFromFile,
    toggleAutoBackup,
    getStorageUsage
  } = useChatPersistence();
  
  // Use keyboard shortcuts
  const { focusManagement, a11yHelpers } = useKeyboardShortcuts({
    enableGlobalShortcuts: true,
    searchInputRef,
  });
  
  // Filter chatrooms based on search query
  const filteredChatrooms = chatrooms.filter(chatroom => 
    chatroom.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
  );

  // Simulate loading
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  // Update search query in Redux when debounced term changes
  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearchTerm));
  }, [debouncedSearchTerm, dispatch]);

  // Handle URL parameter for chatroom
  useEffect(() => {
    if (chatIdFromUrl) {
      setSelectedChatId(chatIdFromUrl);
      dispatch(setCurrentChatroom(chatIdFromUrl));
    } else {
      setSelectedChatId(null);
    }
  }, [chatIdFromUrl, dispatch]);

  // Handle logout
  const handleLogout = () => {
    dispatch(logout());
    toast.success('Logged out successfully');
    navigate('/');
  };

  // Handle file import
  const handleImportFile = (event) => {
    const file = event.target.files[0];
    if (file) {
      importFromFile(file)
        .then(() => {
          // Reset file input
          event.target.value = '';
        })
        .catch((error) => {
          console.error('Import failed:', error);
        });
    }
  };

  // Handle storage info display
  const handleShowStorageInfo = () => {
    const storageInfo = getStorageUsage();
    toast(
      `Storage used: ${storageInfo.totalSizeFormatted}\nAuto-backup: ${autoBackupEnabled ? 'Enabled' : 'Disabled'}`,
      {
        duration: 5000,
        icon: '📊',
      }
    );
  };

  // Handle creating a new chatroom
  const handleCreateChatroom = () => {
    const newChatroom = {
      id: Date.now().toString(),
      name: `New Chat`,
      createdAt: new Date().toISOString(),
      lastMessage: 'How can I help you today?',
      hasGeneratedTitle: false,
    };
    
    dispatch(addChatroom(newChatroom));
    dispatch(setCurrentChatroom(newChatroom.id));
    
    // Small delay to ensure Redux state is updated before navigation
    setTimeout(() => {
      navigate(`/dashboard/chat/${newChatroom.id}`);
    }, 10);
    
    toast.success('New chatroom created');
  };

  // Handle deleting a chatroom with confirmation
  const handleDeleteChatroom = (id, chatName) => {
    setChatToDelete({ id, name: chatName });
    setShowDeleteConfirm(true);
  };

  // Handle confirmed deletion
  const handleConfirmDelete = () => {
    if (chatToDelete) {
      dispatch(deleteChatroom(chatToDelete.id));
      enhancedToast.success('Conversation deleted successfully');
      setChatToDelete(null);
    }
  };

  // Handle cancel deletion
  const handleCancelDelete = () => {
    setChatToDelete(null);
    setShowDeleteConfirm(false);
  };

  // Handle opening a chatroom
  const handleOpenChatroom = (id) => {
    dispatch(setCurrentChatroom(id));
    navigate(`/dashboard/chat/${id}`);
    // Close sidebar on mobile when chat is selected
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] text-[#e6edf3] p-2 md:p-4 lg:p-6">
      {/* GitHub-style Header */}
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50 rounded-lg mb-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-24">
            <div className="flex items-center space-x-4">
              {/* Mobile menu button */}
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden p-3 px-4 text-[#7d8590] hover:text-[#e6edf3] hover:bg-[#21262d] rounded-md transition-colors duration-200"
                aria-label="Toggle sidebar"
              >
                <FiMenu className="w-6 h-6" />
              </button>
              
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#3b82f6] flex items-center justify-center">
                  <span className="text-white font-bold text-sm"></span>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg font-semibold text-[#f0f6fc]">Gemini Chat</h1>
                  <p className="text-xs text-[#7d8590]">AI Assistant Dashboard</p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex items-center space-x-2 text-sm text-[#7d8590]">
                <span>Welcome,</span>
                <span className="text-[#f0f6fc] font-medium">{user?.phoneNumber}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-1.5 text-sm bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] rounded-md transition-colors duration-200"
              >
                <FiLogOut className="w-5 h-5 text-[#f85149]" />
                <span className="hidden sm:inline text-[#e6edf3]">Sign out</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ChatGPT-style Layout */}
      <main className="bg-[#0d1117] text-[#e6edf3] min-h-screen flex relative">
        {/* Mobile Sidebar Overlay */}
        {isSidebarOpen && (
          <div 
            className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}
        
        {/* Left Sidebar - Chat List */}
        <div className={`
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0 md:static fixed left-0 top-16 bottom-0 z-50
          w-80 md:w-[30%] lg:w-[25%] xl:w-[20%]
          bg-[#161b22] border-r border-[#30363d] flex flex-col
          transition-transform duration-300 ease-in-out
          mr-4 rounded-lg
        `}>
          {/* Sidebar Header */}
          <div className="p-4 border-b border-[#30363d]">
            <button
              onClick={handleCreateChatroom}
              className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-sm font-medium bg-[#238636] hover:bg-[#2ea043] text-white rounded-md transition-colors duration-200"
            >
              <FiPlus className="w-4 h-4" />
              <span>New chat</span>
            </button>
          </div>

          {/* Search */}
          <div className="p-4">
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#7d8590] w-4 h-4" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search conversations... (Ctrl+K)"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-10 py-2 text-sm bg-[#0d1117] border border-[#30363d] rounded-md focus:border-[#1f6feb] focus:outline-none focus:ring-1 focus:ring-[#1f6feb] text-[#e6edf3] placeholder-[#7d8590]"
                aria-label="Search conversations"
              />
              {searchInput && (
                <button
                  onClick={() => setSearchInput('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-[#7d8590] hover:text-[#e6edf3] transition-colors duration-200"
                  aria-label="Clear search"
                >
                  <FiX />
                </button>
              )}
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              // Loading skeletons
              <ChatroomSkeleton count={6} />
            ) : filteredChatrooms.length > 0 ? (
              // Chat list items
              <div className="p-2">
                {filteredChatrooms.map((chatroom) => (
                  <div key={chatroom.id} className="relative group">
                    <div
                       onClick={() => handleOpenChatroom(chatroom.id)}
                       className={`flex items-center p-3 mb-2 rounded-md cursor-pointer transition-colors duration-200 group ${
                         selectedChatId === chatroom.id 
                           ? `${colors.tertiary} border-l-2 border-blue-500` 
                           : colors.hover
                       }`}
                     >
                      <div className="flex-1 min-w-0">
                        <h3 className={`text-sm font-medium ${colors.textPrimary} truncate mb-1`}>
                          {chatroom.messages && chatroom.messages.length > 0 ? chatroom.messages[0].content.substring(0, 30) + '...' : chatroom.name}
                        </h3>
                        <p className={`text-xs ${colors.textSecondary} truncate`}>
                          {chatroom.lastMessage || 'How can I help you today?'}
                        </p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          dispatch(deleteChatroom(chatroom.id));
                          enhancedToast.success('Conversation deleted successfully');
                        }}
                        className={`opacity-0 group-hover:opacity-100 p-1 ${colors.textSecondary} hover:text-red-400 rounded transition-all duration-200`}
                        aria-label="Delete chat"
                      >
                        <svg stroke="currentColor" fill="none" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg">
                          <polyline points="3 6 5 6 21 6"></polyline>
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                          <line x1="10" y1="11" x2="10" y2="17"></line>
                          <line x1="14" y1="11" x2="14" y2="17"></line>
                        </svg>
                      </button>
                    </div>
                    

                  </div>
                ))}
              </div>
            ) : (
              // No chats
              <div className="p-6 text-center">
                <div className={`w-12 h-12 mx-auto mb-4 rounded-full ${colors.tertiary} flex items-center justify-center`}>
                  {searchInput ? (
                    <FiSearch className={`text-xl ${colors.textSecondary}`} />
                  ) : (
                    <FiPlus className={`text-xl ${colors.textSecondary}`} />
                  )}
                </div>
                <p className={`text-sm ${colors.textSecondary} mb-3`}>
                  {searchInput ? 'No conversations found' : 'No conversations yet'}
                </p>
                {searchInput && (
                  <button
                    onClick={() => setSearchInput('')}
                    className="text-sm text-[#1f6feb] hover:underline"
                  >
                    Clear search
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Side - Chat Area */}
        <div className="flex-1 md:w-[70%] lg:w-[75%] xl:w-[80%] flex flex-col bg-[#161b22] rounded-lg p-4">
          {selectedChatId ? (
            <Chatroom 
              chatId={selectedChatId} 
              onBack={() => {
                navigate('/dashboard');
                if (window.innerWidth < 768) {
                  setIsSidebarOpen(true);
                }
              }} 
            />
          ) : (
            /* Welcome/Empty State */
            <div className="flex-1 flex items-center justify-center p-4">
              <div className="text-center max-w-md">
                <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-[#21262d] flex items-center justify-center">
                  {/* <FiMessageCircle className="text-2xl text-[#7d8590] " /> */}
                </div>
                <h2 className="text-xl font-semibold text-[#e6edf3] mb-3">
                  Welcome to Gemini Chat
                </h2>
                <p className={`${colors.textSecondary} mb-6 text-sm md:text-base`}>
                  {window.innerWidth < 768 ? 
                    'Tap the menu button to see your conversations or create a new one.' :
                    'Select a conversation from the sidebar to start chatting, or create a new one.'
                  }
                </p>
                <button
                  onClick={handleCreateChatroom}
                  className={`px-6 py-3 ${colors.buttonPrimary} text-white rounded-[10px] border-2 border-white transition-colors duration-200 font-medium text-sm md:text-base w-20 h-1/4`}
                >
                  Start new conversation
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteConfirm}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Are you sure?"
        description={chatToDelete ? `Do you want to delete "${chatToDelete.name}"? This action cannot be undone.` : ''}
        confirmText="Yes"
        cancelText="No"
        variant="destructive"
      />
    </div>
  );
};

export default Dashboard;