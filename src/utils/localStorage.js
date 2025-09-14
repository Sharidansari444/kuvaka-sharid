/**
 * Enhanced localStorage utility with error handling, validation, and automatic cleanup
 */

// Storage keys
export const STORAGE_KEYS = {
  USER: 'user',
  CHATROOMS: 'chatrooms',
  MESSAGES: 'messages',
  CURRENT_CHATROOM: 'currentChatroomId',
  THEME: 'theme',
  AUTH_TOKEN: 'authToken',
  OTP_DATA: 'otpData',
  USER_PREFERENCES: 'userPreferences',
  SEARCH_HISTORY: 'searchHistory',
};

// Default values
const DEFAULT_VALUES = {
  [STORAGE_KEYS.USER_PREFERENCES]: {
    theme: 'system',
    language: 'en',
    notifications: true,
    soundEnabled: true,
  },
  [STORAGE_KEYS.SEARCH_HISTORY]: [],
};

/**
 * Safely get item from localStorage with error handling
 * @param {string} key - Storage key
 * @param {any} defaultValue - Default value if key doesn't exist or parsing fails
 * @returns {any} Parsed value or default
 */
export const getStorageItem = (key, defaultValue = null) => {
  try {
    if (typeof window === 'undefined') return defaultValue;
    
    const item = localStorage.getItem(key);
    if (item === null) {
      return DEFAULT_VALUES[key] || defaultValue;
    }
    
    return JSON.parse(item);
  } catch (error) {
    console.warn(`Error reading from localStorage key "${key}":`, error);
    return DEFAULT_VALUES[key] || defaultValue;
  }
};

/**
 * Safely set item in localStorage with error handling
 * @param {string} key - Storage key
 * @param {any} value - Value to store
 * @returns {boolean} Success status
 */
export const setStorageItem = (key, value) => {
  try {
    if (typeof window === 'undefined') return false;
    
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`Error writing to localStorage key "${key}":`, error);
    
    // Try to clear some space if quota exceeded
    if (error.name === 'QuotaExceededError') {
      cleanupOldData();
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (retryError) {
        console.error('Failed to save after cleanup:', retryError);
      }
    }
    return false;
  }
};

/**
 * Remove item from localStorage
 * @param {string} key - Storage key
 * @returns {boolean} Success status
 */
export const removeStorageItem = (key) => {
  try {
    if (typeof window === 'undefined') return false;
    
    localStorage.removeItem(key);
    return true;
  } catch (error) {
    console.error(`Error removing localStorage key "${key}":`, error);
    return false;
  }
};

/**
 * Clear all app-related localStorage data
 */
export const clearAllStorage = () => {
  try {
    Object.values(STORAGE_KEYS).forEach(key => {
      removeStorageItem(key);
    });
    return true;
  } catch (error) {
    console.error('Error clearing localStorage:', error);
    return false;
  }
};

/**
 * Get storage usage information
 * @returns {object} Storage usage stats
 */
export const getStorageInfo = () => {
  try {
    let totalSize = 0;
    const itemSizes = {};
    
    Object.values(STORAGE_KEYS).forEach(key => {
      const item = localStorage.getItem(key);
      if (item) {
        const size = new Blob([item]).size;
        itemSizes[key] = size;
        totalSize += size;
      }
    });
    
    return {
      totalSize,
      itemSizes,
      totalSizeFormatted: formatBytes(totalSize),
    };
  } catch (error) {
    console.error('Error getting storage info:', error);
    return { totalSize: 0, itemSizes: {}, totalSizeFormatted: '0 B' };
  }
};

/**
 * Clean up old data to free space
 */
const cleanupOldData = () => {
  try {
    // Remove old search history (keep only last 50)
    const searchHistory = getStorageItem(STORAGE_KEYS.SEARCH_HISTORY, []);
    if (searchHistory.length > 50) {
      setStorageItem(STORAGE_KEYS.SEARCH_HISTORY, searchHistory.slice(-50));
    }
    
    // Remove old messages (keep only last 1000 per chatroom)
    const messages = getStorageItem(STORAGE_KEYS.MESSAGES, {});
    let cleaned = false;
    
    Object.keys(messages).forEach(chatroomId => {
      if (messages[chatroomId].length > 1000) {
        messages[chatroomId] = messages[chatroomId].slice(-1000);
        cleaned = true;
      }
    });
    
    if (cleaned) {
      setStorageItem(STORAGE_KEYS.MESSAGES, messages);
    }
    
    console.log('Storage cleanup completed');
  } catch (error) {
    console.error('Error during storage cleanup:', error);
  }
};

/**
 * Format bytes to human readable format
 * @param {number} bytes - Number of bytes
 * @returns {string} Formatted string
 */
const formatBytes = (bytes) => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate and migrate old data format
 */
export const migrateStorageData = () => {
  try {
    // Check if migration is needed
    const migrationVersion = getStorageItem('migrationVersion', 0);
    
    if (migrationVersion < 1) {
      // Migration v1: Ensure user preferences exist
      if (!localStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)) {
        setStorageItem(STORAGE_KEYS.USER_PREFERENCES, DEFAULT_VALUES[STORAGE_KEYS.USER_PREFERENCES]);
      }
      
      setStorageItem('migrationVersion', 1);
      console.log('Storage migration v1 completed');
    }
    
    return true;
  } catch (error) {
    console.error('Error during storage migration:', error);
    return false;
  }
};

/**
 * Export/backup all storage data
 * @returns {object} All storage data
 */
export const exportStorageData = () => {
  try {
    const data = {};
    
    Object.values(STORAGE_KEYS).forEach(key => {
      const item = getStorageItem(key);
      if (item !== null) {
        data[key] = item;
      }
    });
    
    return {
      data,
      timestamp: new Date().toISOString(),
      version: 1,
    };
  } catch (error) {
    console.error('Error exporting storage data:', error);
    return null;
  }
};

/**
 * Import/restore storage data
 * @param {object} backupData - Backup data to restore
 * @returns {boolean} Success status
 */
export const importStorageData = (backupData) => {
  try {
    if (!backupData || !backupData.data) {
      throw new Error('Invalid backup data format');
    }
    
    // Clear existing data
    clearAllStorage();
    
    // Restore data
    Object.entries(backupData.data).forEach(([key, value]) => {
      if (Object.values(STORAGE_KEYS).includes(key)) {
        setStorageItem(key, value);
      }
    });
    
    console.log('Storage data imported successfully');
    return true;
  } catch (error) {
    console.error('Error importing storage data:', error);
    return false;
  }
};

// Initialize storage on module load
if (typeof window !== 'undefined') {
  migrateStorageData();
}