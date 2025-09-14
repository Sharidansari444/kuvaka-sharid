import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { cn } from '../../lib/utils';
import { SiGooglegemini } from 'react-icons/si';

const TypingIndicator = ({ 
  className,
  showAvatar = true,
  message = "Gemini is typing...",
  ...props 
}) => {
  const { colors } = useTheme();

  return (
    <div
      className={cn(
        'group flex gap-3 max-w-4xl mr-auto animate-in slide-in-from-bottom-2',
        className
      )}
      {...props}
    >
      {/* Avatar */}
      {showAvatar && (
        <div className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
          colors.aiBubble,
          colors.aiBubbleText
        )}>
          <SiGooglegemini className="w-4 h-4" />
        </div>
      )}
      
      {/* Typing bubble */}
      <div className="flex flex-col gap-1 items-start">
        <div
          className={cn(
            'relative px-4 py-3 rounded-2xl rounded-bl-md',
            'transition-all duration-200',
            colors.aiBubble,
            colors.aiBubbleText
          )}
        >
          <div className="flex items-center gap-3">
            {/* Animated dots */}
            <div className="flex gap-1">
              <div 
                className={cn(
                  'w-2 h-2 rounded-full animate-bounce',
                  colors.textMuted.replace('text-', 'bg-')
                )} 
                style={{ animationDelay: '0ms', animationDuration: '1.4s' }} 
              />
              <div 
                className={cn(
                  'w-2 h-2 rounded-full animate-bounce',
                  colors.textMuted.replace('text-', 'bg-')
                )} 
                style={{ animationDelay: '0.2s', animationDuration: '1.4s' }} 
              />
              <div 
                className={cn(
                  'w-2 h-2 rounded-full animate-bounce',
                  colors.textMuted.replace('text-', 'bg-')
                )} 
                style={{ animationDelay: '0.4s', animationDuration: '1.4s' }} 
              />
            </div>
            
            {/* Typing text */}
            <span className={cn('text-sm', colors.textMuted)}>
              {message}
            </span>
          </div>
        </div>
        
        {/* Timestamp placeholder */}
        <div className="px-1">
          <span className={cn('text-xs', colors.textMuted, 'opacity-0')}>
            Just now
          </span>
        </div>
      </div>
    </div>
  );
};

TypingIndicator.displayName = 'TypingIndicator';

export default TypingIndicator;