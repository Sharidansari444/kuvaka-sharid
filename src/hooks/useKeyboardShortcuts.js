import { useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addChatroom, setSearchQuery } from '../features/chat/chatSlice';
import { logout } from '../features/auth/authSlice';
import { enhancedToast } from '../utils/toast';

/**
 * Custom hook for managing keyboard shortcuts and accessibility
 * @param {Object} options - Configuration options
 * @param {boolean} options.enableGlobalShortcuts - Enable global shortcuts
 * @param {boolean} options.enableChatShortcuts - Enable chat-specific shortcuts
 * @param {Function} options.onEscape - Custom escape handler
 * @param {Function} options.onEnter - Custom enter handler
 */
const useKeyboardShortcuts = (options = {}) => {
  const {
    enableGlobalShortcuts = true,
    enableChatShortcuts = false,
    onEscape,
    onEnter,
    chatId,
    messageInputRef,
    searchInputRef,
  } = options;

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state) => state.auth);
  const { chatrooms } = useSelector((state) => state.chat);

  // Keyboard shortcut handlers
  const shortcuts = {
    // Global shortcuts
    'ctrl+k': useCallback(() => {
      if (searchInputRef?.current) {
        searchInputRef.current.focus();
        enhancedToast.info('Search focused (Ctrl+K)');
      }
    }, [searchInputRef]),

    'ctrl+n': useCallback(() => {
      if (isAuthenticated) {
        const newChatroom = {
          id: Date.now().toString(),
          name: `New Chat ${chatrooms.length + 1}`,
          createdAt: new Date().toISOString(),
          lastMessage: '',
          lastMessageTime: new Date().toISOString(),
        };
        dispatch(addChatroom(newChatroom));
        navigate(`/chat/${newChatroom.id}`);
        enhancedToast.success('New chat created (Ctrl+N)');
      }
    }, [isAuthenticated, chatrooms.length, dispatch, navigate]),

    'ctrl+shift+l': useCallback(() => {
      if (isAuthenticated) {
        dispatch(logout());
        navigate('/');
        enhancedToast.success('Logged out (Ctrl+Shift+L)');
      }
    }, [isAuthenticated, dispatch, navigate]),

    'ctrl+h': useCallback(() => {
      if (isAuthenticated) {
        navigate('/dashboard');
        enhancedToast.info('Navigated to dashboard (Ctrl+H)');
      }
    }, [isAuthenticated, navigate]),

    'ctrl+/': useCallback(() => {
      const shortcuts = [
        'Ctrl+K - Focus search',
        'Ctrl+N - New chat',
        'Ctrl+H - Go to dashboard',
        'Ctrl+Shift+L - Logout',
        'Ctrl+/ - Show shortcuts',
        'Esc - Close modals/clear search',
        'Enter - Send message (in chat)',
        'Ctrl+Enter - New line (in chat)',
      ];
      enhancedToast.info(
        `Keyboard Shortcuts:\n${shortcuts.join('\n')}`,
        { duration: 8000 }
      );
    }, []),

    // Chat-specific shortcuts
    'ctrl+enter': useCallback(() => {
      if (enableChatShortcuts && messageInputRef?.current) {
        // Insert new line in message input
        const input = messageInputRef.current;
        const start = input.selectionStart;
        const end = input.selectionEnd;
        const value = input.value;
        input.value = value.substring(0, start) + '\n' + value.substring(end);
        input.selectionStart = input.selectionEnd = start + 1;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, [enableChatShortcuts, messageInputRef]),

    'enter': useCallback((e) => {
      if (enableChatShortcuts && !e.ctrlKey && !e.shiftKey && onEnter) {
        e.preventDefault();
        onEnter();
      }
    }, [enableChatShortcuts, onEnter]),

    'escape': useCallback(() => {
      if (onEscape) {
        onEscape();
      } else {
        // Default escape behavior
        if (searchInputRef?.current) {
          searchInputRef.current.value = '';
          dispatch(setSearchQuery(''));
          searchInputRef.current.blur();
        }
      }
    }, [onEscape, searchInputRef, dispatch]),

    // Navigation shortcuts
    'ctrl+1': useCallback(() => {
      if (isAuthenticated && chatrooms[0]) {
        navigate(`/chat/${chatrooms[0].id}`);
      }
    }, [isAuthenticated, chatrooms, navigate]),

    'ctrl+2': useCallback(() => {
      if (isAuthenticated && chatrooms[1]) {
        navigate(`/chat/${chatrooms[1].id}`);
      }
    }, [isAuthenticated, chatrooms, navigate]),

    'ctrl+3': useCallback(() => {
      if (isAuthenticated && chatrooms[2]) {
        navigate(`/chat/${chatrooms[2].id}`);
      }
    }, [isAuthenticated, chatrooms, navigate]),
  };

  // Key combination parser
  const parseKeyCombo = useCallback((e) => {
    const keys = [];
    if (e.ctrlKey) keys.push('ctrl');
    if (e.shiftKey) keys.push('shift');
    if (e.altKey) keys.push('alt');
    if (e.metaKey) keys.push('meta');
    
    const key = e.key.toLowerCase();
    if (!['control', 'shift', 'alt', 'meta'].includes(key)) {
      keys.push(key);
    }
    
    return keys.join('+');
  }, []);

  // Main keyboard event handler
  const handleKeyDown = useCallback((e) => {
    // Skip if user is typing in an input/textarea (except for specific shortcuts)
    const isInputFocused = ['INPUT', 'TEXTAREA'].includes(e.target.tagName);
    const keyCombo = parseKeyCombo(e);
    
    // Allow certain shortcuts even when input is focused
    const allowedInInput = [
      'ctrl+k', 'ctrl+n', 'ctrl+h', 'ctrl+shift+l', 'ctrl+/', 
      'escape', 'enter', 'ctrl+enter', 'ctrl+1', 'ctrl+2', 'ctrl+3'
    ];
    
    if (isInputFocused && !allowedInInput.includes(keyCombo)) {
      return;
    }
    
    // Execute shortcut if it exists
    if (shortcuts[keyCombo]) {
      e.preventDefault();
      shortcuts[keyCombo](e);
    }
  }, [shortcuts, parseKeyCombo]);

  // Focus management utilities
  const focusManagement = {
    focusSearch: () => {
      if (searchInputRef?.current) {
        searchInputRef.current.focus();
      }
    },
    
    focusMessageInput: () => {
      if (messageInputRef?.current) {
        messageInputRef.current.focus();
      }
    },
    
    blurAll: () => {
      if (document.activeElement) {
        document.activeElement.blur();
      }
    },
  };

  // Accessibility helpers
  const a11yHelpers = {
    announceToScreenReader: (message) => {
      const announcement = document.createElement('div');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = message;
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);
    },
    
    setFocusTrap: (element) => {
      const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];
      
      const handleTabKey = (e) => {
        if (e.key === 'Tab') {
          if (e.shiftKey) {
            if (document.activeElement === firstElement) {
              e.preventDefault();
              lastElement.focus();
            }
          } else {
            if (document.activeElement === lastElement) {
              e.preventDefault();
              firstElement.focus();
            }
          }
        }
      };
      
      element.addEventListener('keydown', handleTabKey);
      return () => element.removeEventListener('keydown', handleTabKey);
    },
  };

  // Setup event listeners
  useEffect(() => {
    if (enableGlobalShortcuts || enableChatShortcuts) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [handleKeyDown, enableGlobalShortcuts, enableChatShortcuts]);

  return {
    focusManagement,
    a11yHelpers,
    shortcuts: Object.keys(shortcuts),
  };
};

export default useKeyboardShortcuts;