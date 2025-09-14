import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../lib/utils';
import { enhancedToast } from '../../utils/toast';

// Icons
const SendIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
  </svg>
);

const AttachIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
  </svg>
);

const ImageIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const EnhancedInputBar = ({
  onSendMessage,
  onFileUpload,
  placeholder = "Type your message...",
  disabled = false,
  maxLength = 4000,
  allowFileUpload = true,
  acceptedFileTypes = "image/*",
  maxFileSize = 5 * 1024 * 1024, // 5MB
  initialValue = '',
  onValueChange,
  className,
  ...props
}) => {
  const { colors } = useTheme();
  const [message, setMessage] = useState(initialValue);
  const [attachedFiles, setAttachedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    }
  }, [message]);

  // Sync with initialValue changes
  useEffect(() => {
    setMessage(initialValue);
  }, [initialValue]);

  // Call onValueChange when message changes
  useEffect(() => {
    if (onValueChange) {
      onValueChange(message);
    }
  }, [message, onValueChange]);

  // Focus on mount
  useEffect(() => {
    if (textareaRef.current && !disabled) {
      textareaRef.current.focus();
    }
  }, [disabled]);

  const handleSend = () => {
    const trimmedMessage = message.trim();
    
    if (!trimmedMessage && attachedFiles.length === 0) {
      enhancedToast.error('Please enter a message or attach a file');
      return;
    }

    if (trimmedMessage.length > maxLength) {
      enhancedToast.error(`Message too long. Maximum ${maxLength} characters allowed.`);
      return;
    }

    // Send message with files
    onSendMessage({
      text: trimmedMessage,
      files: attachedFiles,
      timestamp: new Date().toISOString()
    });

    // Reset form
    setMessage('');
    setAttachedFiles([]);
    
    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    // Send on Enter (without Shift)
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    
    // Clear on Escape
    if (e.key === 'Escape') {
      setMessage('');
      setAttachedFiles([]);
    }
  };

  const handleFileSelect = (files) => {
    const validFiles = [];
    const fileArray = Array.from(files);

    fileArray.forEach(file => {
      // Check file size
      if (file.size > maxFileSize) {
        enhancedToast.error(`File "${file.name}" is too large. Maximum size is ${Math.round(maxFileSize / 1024 / 1024)}MB.`);
        return;
      }

      // Check file type
      if (acceptedFileTypes !== '*' && !file.type.match(acceptedFileTypes)) {
        enhancedToast.error(`File "${file.name}" is not a supported file type.`);
        return;
      }

      validFiles.push({
        file,
        id: Math.random().toString(36).substr(2, 9),
        name: file.name,
        size: file.size,
        type: file.type,
        preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null
      });
    });

    if (validFiles.length > 0) {
      setAttachedFiles(prev => [...prev, ...validFiles]);
      enhancedToast.success(`${validFiles.length} file(s) attached`);
    }
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files);
    }
    // Reset input
    e.target.value = '';
  };

  const removeFile = (fileId) => {
    setAttachedFiles(prev => {
      const updated = prev.filter(f => f.id !== fileId);
      // Cleanup preview URLs
      const removed = prev.find(f => f.id === fileId);
      if (removed && removed.preview) {
        URL.revokeObjectURL(removed.preview);
      }
      return updated;
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className={cn('relative', className)} {...props}>
      {/* File Attachments Preview */}
      {attachedFiles.length > 0 && (
        <div className={cn(
          'mb-3 p-3 rounded-lg border',
          colors.secondary,
          colors.border
        )}>
          <div className="flex flex-wrap gap-2">
            {attachedFiles.map(file => (
              <div
                key={file.id}
                className={cn(
                  'flex items-center gap-2 px-3 py-2 rounded-lg border',
                  colors.tertiary,
                  colors.border
                )}
              >
                {file.preview ? (
                  <img 
                    src={file.preview} 
                    alt={file.name}
                    className="w-8 h-8 object-cover rounded"
                  />
                ) : (
                  <AttachIcon />
                )}
                <div className="flex-1 min-w-0">
                  <p className={cn('text-sm font-medium truncate', colors.textPrimary)}>
                    {file.name}
                  </p>
                  <p className={cn('text-xs', colors.textMuted)}>
                    {formatFileSize(file.size)}
                  </p>
                </div>
                <button
                  onClick={() => removeFile(file.id)}
                  className={cn(
                    'p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/20 text-red-500 transition-colors',
                    'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50'
                  )}
                  title="Remove file"
                >
                  <CloseIcon />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Container - Gemini Style */}
      <div
        className={cn(
          'relative flex items-end gap-3 p-4 rounded-3xl border-2 transition-all duration-300 shadow-lg',
          'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-600',
          'focus-within:border-blue-500 focus-within:shadow-xl focus-within:shadow-blue-100 dark:focus-within:shadow-blue-900/20',
          'hover:border-gray-300 dark:hover:border-gray-500',
          isDragging && 'border-blue-500 shadow-xl shadow-blue-100 dark:shadow-blue-900/20 bg-blue-50 dark:bg-blue-900/20',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* File Upload Button */}
        {allowFileUpload && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept={acceptedFileTypes}
              onChange={handleFileInputChange}
              className="hidden"
              disabled={disabled}
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={disabled}
              className={cn(
                'p-2 rounded-lg transition-colors duration-200',
                colors.textMuted,
                colors.hover,
                'hover:' + colors.textPrimary,
                'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50',
                disabled && 'cursor-not-allowed'
              )}
              title="Attach file"
            >
              <ImageIcon />
            </button>
          </>
        )}

        {/* Text Input - Gemini Style */}
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          rows={1}
          className={cn(
            'flex-1 resize-none border-0 bg-transparent outline-none text-base',
            'placeholder:text-gray-500 dark:placeholder:text-gray-400',
            'text-gray-900 dark:text-gray-100',
            'scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600',
            'leading-relaxed'
          )}
          style={{ maxHeight: '120px', minHeight: '24px' }}
        />

        {/* Character Count */}
        {message.length > maxLength * 0.8 && (
          <div className={cn(
            'absolute -top-6 right-2 text-xs',
            message.length > maxLength ? 'text-red-500' : colors.textMuted
          )}>
            {message.length}/{maxLength}
          </div>
        )}

        {/* Send Button - Gemini Style */}
        <button
          onClick={handleSend}
          disabled={disabled || (!message.trim() && attachedFiles.length === 0)}
          className={cn(
            'p-3 rounded-full transition-all duration-300 transform',
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50',
            (message.trim() || attachedFiles.length > 0) && !disabled
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95'
              : 'bg-gray-200 dark:bg-gray-600 text-gray-400 dark:text-gray-500 cursor-not-allowed'
          )}
          title="Send message (Enter)"
        >
          <SendIcon />
        </button>
      </div>

      {/* Drag Overlay */}
      {isDragging && (
        <div className="absolute inset-0 bg-blue-500/10 border-2 border-dashed border-blue-500 rounded-2xl flex items-center justify-center">
          <div className="text-center">
            <ImageIcon className="w-8 h-8 mx-auto mb-2 text-blue-500" />
            <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
              Drop files here to attach
            </p>
          </div>
        </div>
      )}

      {/* Keyboard Shortcuts Help */}
      <div className={cn('mt-2 text-xs', colors.textMuted)}>
        <span>Press Enter to send, Shift+Enter for new line, Esc to clear</span>
      </div>
    </div>
  );
};

EnhancedInputBar.displayName = 'EnhancedInputBar';

export default EnhancedInputBar;