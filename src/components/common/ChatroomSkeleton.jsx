import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';

const ChatroomSkeleton = ({ count = 6 }) => {
  const { colors } = useTheme();
  
  return (
    <div className="p-2">
      {[...Array(count)].map((_, index) => (
        <div key={index} className={`p-3 mb-2 ${colors.tertiary} rounded-md animate-pulse`}>
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <div className={`h-4 ${colors.secondary} rounded mb-2 w-3/4`}></div>
              <div className={`h-3 ${colors.secondary} rounded w-1/2`}></div>
            </div>
            <div className="ml-3">
              <div className={`h-4 w-4 ${colors.secondary} rounded`}></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ChatroomSkeleton;