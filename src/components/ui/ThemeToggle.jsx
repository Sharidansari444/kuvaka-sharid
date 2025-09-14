import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { FiSun, FiMoon } from 'react-icons/fi';

const ThemeToggle = ({ className = '' }) => {
  const { isDarkMode, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`
        relative inline-flex items-center justify-center
        w-14 h-7 rounded-full transition-all duration-300 ease-in-out
        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
        shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95
        ${isDarkMode 
          ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700' 
          : 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600'
        }
        ${className}
      `}
      aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
    >
      {/* Toggle Circle */}
      <span
        className={`
          absolute inline-block w-6 h-6 rounded-full bg-white
          shadow-lg transform transition-transform duration-300 ease-in-out
          flex items-center justify-center
          ${isDarkMode ? 'translate-x-3.5' : '-translate-x-3.5'}
        `}
      >
        {/* Icon */}
        {isDarkMode ? (
          <FiMoon className="w-6 h-6 text-blue-600" />
        ) : (
          <FiSun className="w-6 h-6 text-yellow-600" />
        )}
      </span>
      

    </button>
  );
};

export default ThemeToggle;