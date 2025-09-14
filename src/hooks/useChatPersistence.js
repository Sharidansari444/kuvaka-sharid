import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { exportChatData, importChatData, toggleAutoBackup } from '../features/chat/chatSlice';
import { exportStorageData, importStorageData, getStorageInfo } from '../utils/localStorage';
import { toast } from 'react-hot-toast';

/**
 * Custom hook to manage chat data persistence and backup functionality
 */
export const useChatPersistence = () => {
  const dispatch = useDispatch();
  const { 
    chatrooms, 
    messages, 
    autoBackupEnabled, 
    lastBackupTime 
  } = useSelector((state) => state.chat);

  // Auto-backup every 30 minutes if enabled
  useEffect(() => {
    if (!autoBackupEnabled) return;

    const autoBackup = () => {
      try {
        const backupData = exportStorageData();
        if (backupData) {
          // Store backup in a separate localStorage key
          localStorage.setItem('autoBackup', JSON.stringify(backupData));
          console.log('Auto-backup completed at', new Date().toISOString());
        }
      } catch (error) {
        console.error('Auto-backup failed:', error);
      }
    };

    // Initial backup after 5 minutes
    const initialTimeout = setTimeout(autoBackup, 5 * 60 * 1000);
    
    // Regular backups every 30 minutes
    const interval = setInterval(autoBackup, 30 * 60 * 1000);

    return () => {
      clearTimeout(initialTimeout);
      clearInterval(interval);
    };
  }, [autoBackupEnabled]);

  // Export chat data to file
  const exportToFile = useCallback(() => {
    try {
      const chatData = {
        chatrooms,
        messages,
        exportTime: new Date().toISOString(),
        version: '1.0'
      };

      const blob = new Blob([JSON.stringify(chatData, null, 2)], {
        type: 'application/json'
      });
      
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `gemini-chat-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success('Chat data exported successfully!');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Failed to export chat data');
    }
  }, [chatrooms, messages]);

  // Import chat data from file
  const importFromFile = useCallback((file) => {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('No file provided'));
        return;
      }

      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          const data = JSON.parse(event.target.result);
          
          // Validate data structure
          if (!data.chatrooms || !data.messages) {
            throw new Error('Invalid backup file format');
          }

          // Import the data
          dispatch(importChatData(data));
          toast.success('Chat data imported successfully!');
          resolve(data);
        } catch (error) {
          console.error('Import failed:', error);
          toast.error('Failed to import chat data: ' + error.message);
          reject(error);
        }
      };

      reader.onerror = () => {
        const error = new Error('Failed to read file');
        toast.error('Failed to read backup file');
        reject(error);
      };

      reader.readAsText(file);
    });
  }, [dispatch]);

  // Get storage usage information
  const getStorageUsage = useCallback(() => {
    return getStorageInfo();
  }, []);

  // Clear all chat data
  const clearAllData = useCallback(() => {
    if (window.confirm('Are you sure you want to clear all chat data? This action cannot be undone.')) {
      try {
        // Reset to default state
        dispatch(importChatData({ chatrooms: [], messages: {} }));
        toast.success('All chat data cleared');
      } catch (error) {
        console.error('Clear data failed:', error);
        toast.error('Failed to clear chat data');
      }
    }
  }, [dispatch]);

  // Toggle auto-backup
  const toggleAutoBackupSetting = useCallback(() => {
    dispatch(toggleAutoBackup());
    toast.success(`Auto-backup ${autoBackupEnabled ? 'disabled' : 'enabled'}`);
  }, [dispatch, autoBackupEnabled]);

  // Restore from auto-backup
  const restoreFromAutoBackup = useCallback(() => {
    try {
      const autoBackup = localStorage.getItem('autoBackup');
      if (!autoBackup) {
        toast.error('No auto-backup found');
        return;
      }

      const backupData = JSON.parse(autoBackup);
      if (importStorageData(backupData)) {
        // Reload the page to apply the restored data
        window.location.reload();
      } else {
        toast.error('Failed to restore from auto-backup');
      }
    } catch (error) {
      console.error('Restore from auto-backup failed:', error);
      toast.error('Failed to restore from auto-backup');
    }
  }, []);

  // Check for data corruption and attempt recovery
  useEffect(() => {
    const checkDataIntegrity = () => {
      try {
        // Check if chatrooms is an array
        if (!Array.isArray(chatrooms)) {
          console.warn('Chatrooms data corrupted, attempting recovery...');
          // Attempt to restore from auto-backup
          const autoBackup = localStorage.getItem('autoBackup');
          if (autoBackup) {
            const backupData = JSON.parse(autoBackup);
            if (backupData.data && Array.isArray(backupData.data.chatrooms)) {
              dispatch(importChatData(backupData.data));
              toast.success('Data recovered from auto-backup');
            }
          }
        }

        // Check if messages is an object
        if (typeof messages !== 'object' || messages === null) {
          console.warn('Messages data corrupted');
        }
      } catch (error) {
        console.error('Data integrity check failed:', error);
      }
    };

    checkDataIntegrity();
  }, [chatrooms, messages, dispatch]);

  return {
    autoBackupEnabled,
    lastBackupTime,
    exportToFile,
    importFromFile,
    getStorageUsage,
    clearAllData,
    toggleAutoBackup: toggleAutoBackupSetting,
    restoreFromAutoBackup,
  };
};