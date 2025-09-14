import React from 'react';

const MessageSkeleton = ({ isUser = false, count = 1 }) => {
  return (
    <>
      {[...Array(count)].map((_, index) => (
        <div
          key={index}
          className={`flex mb-4 animate-pulse ${
            isUser ? 'justify-end' : 'justify-start'
          }`}
        >
          {!isUser && (
            <div className="w-8 h-8 rounded-full bg-[#30363d] mr-3 flex-shrink-0"></div>
          )}
          <div
            className={`max-w-[70%] ${
              isUser
                ? 'bg-[#30363d] rounded-l-lg rounded-tr-lg'
                : 'bg-[#21262d] rounded-r-lg rounded-tl-lg'
            } p-3`}
          >
            <div className="space-y-2">
              <div className="h-4 bg-[#7d8590] rounded w-full"></div>
              <div className="h-4 bg-[#7d8590] rounded w-3/4"></div>
              {Math.random() > 0.5 && (
                <div className="h-4 bg-[#7d8590] rounded w-1/2"></div>
              )}
            </div>
            <div className="flex justify-between items-center mt-2">
              <div className="h-3 bg-[#7d8590] rounded w-16"></div>
              {isUser && (
                <div className="h-3 w-3 bg-[#7d8590] rounded-full"></div>
              )}
            </div>
          </div>
          {isUser && (
            <div className="w-8 h-8 rounded-full bg-[#30363d] ml-3 flex-shrink-0"></div>
          )}
        </div>
      ))}
    </>
  );
};

export default MessageSkeleton;