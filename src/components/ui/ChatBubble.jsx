import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { IoCopy, IoCheckmark, IoPersonCircle } from 'react-icons/io5';
import { SiGooglegemini } from 'react-icons/si';
import { enhancedToast } from '../../utils/toast';
import { useTheme } from '../../contexts/ThemeContext';

const ChatBubble = ({
  message,
  isUser = false,
  timestamp,
  avatar,
  showAvatar = true,
  showTimestamp = true,
  onCopy,
  onEdit,
  onDelete,
  className,
  contentClassName,
  isTyping = false,
  isError = false,
  ...props
}) => {
  const [copied, setCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const { colors } = useTheme();

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      enhancedToast.success('Message copied to clipboard');
      
      if (onCopy) {
        onCopy(message);
      }
      
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      enhancedToast.error('Failed to copy message');
    }
  };

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = (now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const renderAvatar = () => {
    if (!showAvatar) return null;
    
    if (avatar) {
      return (
        <img
          src={avatar}
          alt={isUser ? 'User' : 'AI'}
          className="w-8 h-8 rounded-full object-cover"
        />
      );
    }
    
    return (
      <div className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center',
        isUser ? colors.userBubble + ' text-white' : colors.aiBubble + ' ' + colors.aiBubbleText
      )}>
        {isUser ? (
          <IoPersonCircle className="w-6 h-6" />
          ) : (
            <SiGooglegemini className="w-5 h-5" />
        )}
      </div>
    );
  };

  const renderTypingIndicator = () => (
    <div className="flex items-center gap-1 py-2">
      <div className="flex gap-1">
        <div className={`w-2 h-2 ${colors.textMuted.replace('text-', 'bg-')} rounded-full animate-bounce`} style={{ animationDelay: '0ms' }} />
        <div className={`w-2 h-2 ${colors.textMuted.replace('text-', 'bg-')} rounded-full animate-bounce`} style={{ animationDelay: '150ms' }} />
        <div className={`w-2 h-2 ${colors.textMuted.replace('text-', 'bg-')} rounded-full animate-bounce`} style={{ animationDelay: '300ms' }} />
      </div>
      <span className={`text-xs ${colors.textMuted} ml-2`}>Gemini is typing...</span>
    </div>
  );

  const renderActions = () => {
    if (!isHovered || isTyping) return null;
    
    return (
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={handleCopy}
          className={cn(
            `p-1.5 rounded-md ${colors.textMuted} hover:${colors.textPrimary}`,
            `${colors.hover} transition-colors duration-200`,
            'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
          )}
          aria-label="Copy message"
          title="Copy message"
        >
          {copied ? (
            <IoCheckmark className="w-5 h-5 text-green-500" />
          ) : (
            <IoCopy className="w-5 h-5" />
          )}
        </button>
        
        {onEdit && isUser && (
          <button
            onClick={() => onEdit(message)}
            className={cn(
              `p-1.5 rounded-md ${colors.textMuted} hover:${colors.textPrimary}`,
              `${colors.hover} transition-colors duration-200`,
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50'
            )}
            aria-label="Edit message"
            title="Edit message"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        )}
        
        {onDelete && (
          <button
            onClick={() => onDelete(message)}
            className={cn(
              `p-1.5 rounded-md ${colors.textMuted} hover:text-red-400`,
              `${colors.hover} transition-colors duration-200`,
              'focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50'
            )}
            aria-label="Delete message"
            title="Delete message"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        )}
      </div>
    );
  };

  return (
    <div
      className={cn(
        'group flex gap-3 max-w-4xl',
        isUser ? 'ml-auto flex-row-reverse' : 'mr-auto',
        className
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      {...props}
    >
      {renderAvatar()}
      
      <div className={cn(
        'flex flex-col gap-1',
        isUser ? 'items-end' : 'items-start'
      )}>
        <div
          className={cn(
            'relative px-4 py-3 rounded-2xl max-w-2xl break-words',
            'transition-all duration-200 animate-in slide-in-from-bottom-2',
            isUser ? [
              colors.userBubble,
              colors.userBubbleText,
              'rounded-br-md',
              isError && 'bg-red-600'
            ] : [
              colors.aiBubble,
              colors.aiBubbleText,
              'rounded-bl-md',
              isError && 'bg-red-900/20 border-red-500/30 text-red-200'
            ],
            contentClassName
          )}
        >
          {isTyping ? renderTypingIndicator() : (
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
              {message}
            </div>
          )}
          
          {/* Error indicator */}
          {isError && !isTyping && (
            <div className="flex items-center gap-2 mt-2 pt-2 border-t border-current/20">
              <svg className="w-4 h-4 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className="text-xs opacity-90">Failed to send</span>
            </div>
          )}
        </div>
        
        {/* Timestamp and actions */}
        <div className={cn(
          'flex items-center gap-2 px-1',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}>
          {showTimestamp && timestamp && (
            <span className={`text-xs ${colors.textMuted}`}>
              {formatTimestamp(timestamp)}
            </span>
          )}
          
          {renderActions()}
        </div>
      </div>
    </div>
  );
};

ChatBubble.displayName = 'ChatBubble';

export default ChatBubble;

// System message component
export const SystemMessage = ({ message, timestamp, className, ...props }) => {
  const { colors } = useTheme();
  
  return (
    <div
      className={cn(
        'flex justify-center my-4',
        className
      )}
      {...props}
    >
      <div className={`flex items-center gap-2 px-3 py-1.5 ${colors.secondary} ${colors.border} border rounded-full`}>
        <div className={`w-2 h-2 ${colors.textMuted.replace('text-', 'bg-')} rounded-full`} />
        <span className={`text-xs ${colors.textMuted}`}>{message}</span>
        {timestamp && (
          <span className={`text-xs ${colors.textMuted} opacity-70`}>
            {new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        )}
      </div>
    </div>
  );
};

SystemMessage.displayName = 'SystemMessage';