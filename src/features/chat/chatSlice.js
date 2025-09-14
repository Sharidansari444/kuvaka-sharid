import { createSlice } from '@reduxjs/toolkit';
import { getStorageItem, setStorageItem, removeStorageItem, STORAGE_KEYS } from '../../utils/localStorage';

// Helper to get chatrooms from localStorage or use default
const getChatrooms = () => {
  const storedChatrooms = getStorageItem(STORAGE_KEYS.CHATROOMS);
  if (storedChatrooms && Array.isArray(storedChatrooms)) {
    return storedChatrooms;
  }
  // Default chatrooms if none exist
  const defaultChatrooms = [
    {
      id: '1',
      name: 'General Chat',
      createdAt: new Date().toISOString(),
      lastMessage: 'Welcome to Gemini AI!',
    },
    {
      id: '2',
      name: 'Code Assistant',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
      lastMessage: 'How can I help with your code today?',
    },
  ];
  setStorageItem(STORAGE_KEYS.CHATROOMS, defaultChatrooms);
  return defaultChatrooms;
};

// Helper to get messages from localStorage or use default
const getMessages = () => {
  const storedMessages = getStorageItem(STORAGE_KEYS.MESSAGES);
  if (storedMessages && typeof storedMessages === 'object') {
    return storedMessages;
  }
  // Default messages if none exist
  const defaultMessages = {
    '1': generateDummyMessages('1', 25),
    '2': generateDummyMessages('2', 25),
  };
  setStorageItem(STORAGE_KEYS.MESSAGES, defaultMessages);
  return defaultMessages;
};

// Generate dummy messages for testing
const generateDummyMessages = (chatroomId, count) => {
  const messages = [];
  const now = new Date();
  
  const userMessages = [
    "Hello there!",
    "How does this work?",
    "Can you help me with something?",
    "I'm trying to understand this concept.",
    "What's the best way to approach this problem?",
  ];
  
  const aiMessages = [
    "Hi! I'm Gemini, your AI assistant. How can I help you today?",
    "That's a great question. Let me explain...",
    "I'd be happy to help you with that. Here's what you need to know...",
    "Based on my understanding, I would recommend...",
    "Let me analyze this for you. The key points are...",
  ];
  
  for (let i = 0; i < count; i++) {
    // User message
    messages.push({
      id: `${chatroomId}-${i * 2}`,
      chatroomId,
      content: userMessages[i % userMessages.length],
      sender: 'user',
      timestamp: new Date(now - (count - i) * 600000).toISOString(), // 10 minutes apart
    });
    
    // AI response
    messages.push({
      id: `${chatroomId}-${i * 2 + 1}`,
      chatroomId,
      content: aiMessages[i % aiMessages.length],
      sender: 'ai',
      timestamp: new Date(now - (count - i) * 600000 + 30000).toISOString(), // 30 seconds after user message
    });
  }
  
  return messages;
};

const initialState = {
  chatrooms: getChatrooms(),
  messages: getMessages(),
  currentChatroomId: getStorageItem(STORAGE_KEYS.CURRENT_CHATROOM, '1'),
  searchHistory: getStorageItem(STORAGE_KEYS.SEARCH_HISTORY, []),
  isLoading: false,
  isTyping: false,
  error: null,
  page: 1,
  hasMore: true,
  searchQuery: '',
  lastBackupTime: getStorageItem('lastBackupTime'),
  autoBackupEnabled: getStorageItem('autoBackupEnabled', true),
};

export const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setChatrooms: (state, action) => {
      state.chatrooms = action.payload;
      setStorageItem(STORAGE_KEYS.CHATROOMS, action.payload);
    },
    addChatroom: (state, action) => {
      state.chatrooms.unshift(action.payload);
      setStorageItem(STORAGE_KEYS.CHATROOMS, state.chatrooms);
    },
    deleteChatroom: (state, action) => {
      state.chatrooms = state.chatrooms.filter(chatroom => chatroom.id !== action.payload);
      // Also delete messages for this chatroom
      if (state.messages[action.payload]) {
        delete state.messages[action.payload];
        setStorageItem(STORAGE_KEYS.MESSAGES, state.messages);
      }
      setStorageItem(STORAGE_KEYS.CHATROOMS, state.chatrooms);
      
      // If the deleted chatroom was the current one, switch to the first available chatroom
      if (state.currentChatroomId === action.payload && state.chatrooms.length > 0) {
        state.currentChatroomId = state.chatrooms[0].id;
        setStorageItem(STORAGE_KEYS.CURRENT_CHATROOM, state.currentChatroomId);
      }
    },
    setCurrentChatroom: (state, action) => {
      state.currentChatroomId = action.payload;
      state.page = 1;
      state.hasMore = true;
      setStorageItem(STORAGE_KEYS.CURRENT_CHATROOM, action.payload);
    },
    addMessage: (state, action) => {
      const { chatroomId, message } = action.payload;
      
      // Initialize messages array for this chatroom if it doesn't exist
      if (!state.messages[chatroomId]) {
        state.messages[chatroomId] = [];
      }
      
      // Add the new message
      state.messages[chatroomId].push(message);
      
      // Update the last message in the chatroom
      const chatroomIndex = state.chatrooms.findIndex(c => c.id === chatroomId);
      if (chatroomIndex !== -1) {
        state.chatrooms[chatroomIndex].lastMessage = message.content || 'Image shared';
        state.chatrooms[chatroomIndex].lastMessageTime = message.timestamp;
      }
      
      // Save to localStorage with error handling
      setStorageItem(STORAGE_KEYS.MESSAGES, state.messages);
      setStorageItem(STORAGE_KEYS.CHATROOMS, state.chatrooms);
      
      // Auto-backup if enabled
      if (state.autoBackupEnabled) {
        const now = new Date().toISOString();
        state.lastBackupTime = now;
        setStorageItem('lastBackupTime', now);
      }
    },
    setTypingStatus: (state, action) => {
      state.isTyping = action.payload;
    },
    loadMoreMessages: (state) => {
      state.page += 1;
      // In a real app, we would fetch more messages here
      // For this demo, we'll just set hasMore to false after a certain point
      if (state.page > 5) {
        state.hasMore = false;
      }
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
      
      // Add to search history if it's a non-empty query
      if (action.payload.trim() && !state.searchHistory.includes(action.payload)) {
        state.searchHistory.unshift(action.payload);
        // Keep only last 20 searches
        if (state.searchHistory.length > 20) {
          state.searchHistory = state.searchHistory.slice(0, 20);
        }
        setStorageItem(STORAGE_KEYS.SEARCH_HISTORY, state.searchHistory);
      }
    },
    updateChatroomTitle: (state, action) => {
      const { chatroomId, title } = action.payload;
      const chatroomIndex = state.chatrooms.findIndex(c => c.id === chatroomId);
      if (chatroomIndex !== -1) {
        state.chatrooms[chatroomIndex].name = title;
        state.chatrooms[chatroomIndex].hasGeneratedTitle = true;
        setStorageItem(STORAGE_KEYS.CHATROOMS, state.chatrooms);
      }
    },
    clearSearchHistory: (state) => {
      state.searchHistory = [];
      removeStorageItem(STORAGE_KEYS.SEARCH_HISTORY);
    },
    toggleAutoBackup: (state) => {
      state.autoBackupEnabled = !state.autoBackupEnabled;
      setStorageItem('autoBackupEnabled', state.autoBackupEnabled);
    },
    exportChatData: (state) => {
      // This will be handled by a thunk or component
      return {
        chatrooms: state.chatrooms,
        messages: state.messages,
        exportTime: new Date().toISOString(),
      };
    },
    importChatData: (state, action) => {
      const { chatrooms, messages } = action.payload;
      if (chatrooms && Array.isArray(chatrooms)) {
        state.chatrooms = chatrooms;
        setStorageItem(STORAGE_KEYS.CHATROOMS, chatrooms);
      }
      if (messages && typeof messages === 'object') {
        state.messages = messages;
        setStorageItem(STORAGE_KEYS.MESSAGES, messages);
      }
    },
  },
});

export const {
  setChatrooms,
  addChatroom,
  deleteChatroom,
  setCurrentChatroom,
  addMessage,
  setTypingStatus,
  loadMoreMessages,
  setSearchQuery,
  updateChatroomTitle,
  clearSearchHistory,
  toggleAutoBackup,
  exportChatData,
  importChatData,
} = chatSlice.actions;

export default chatSlice.reducer;