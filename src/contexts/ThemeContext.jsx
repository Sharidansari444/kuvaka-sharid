import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    // Check localStorage for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    // Check system preference
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    // Save theme preference to localStorage
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    
    // Apply theme to document root
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev);
  };

  const theme = {
    isDarkMode,
    toggleTheme,
    colors: {
      // Background colors
      primary: isDarkMode ? 'bg-gray-900' : 'bg-white',
      secondary: isDarkMode ? 'bg-gray-800' : 'bg-gray-50',
      tertiary: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
      
      // Text colors
      textPrimary: isDarkMode ? 'text-white' : 'text-gray-900',
      textSecondary: isDarkMode ? 'text-gray-300' : 'text-gray-600',
      textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-500',
      
      // Border colors
      border: isDarkMode ? 'border-gray-600' : 'border-gray-200',
      borderLight: isDarkMode ? 'border-gray-700' : 'border-gray-100',
      
      // Input colors
      inputBg: isDarkMode ? 'bg-gray-800' : 'bg-white',
      inputText: isDarkMode ? 'text-white' : 'text-gray-900',
      inputPlaceholder: isDarkMode ? 'placeholder-gray-400' : 'placeholder-gray-500',
      inputBorder: isDarkMode ? 'border-gray-600' : 'border-gray-300',
      inputFocus: isDarkMode ? 'focus:border-blue-400' : 'focus:border-blue-500',
      
      // Button colors
      buttonPrimary: isDarkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600',
      buttonSecondary: isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300',
      buttonText: isDarkMode ? 'text-white' : 'text-white',
      
      // Message bubble colors
      userBubble: isDarkMode ? 'bg-blue-600' : 'bg-blue-500',
      aiBubble: isDarkMode ? 'bg-gray-700' : 'bg-gray-100',
      userBubbleText: 'text-white',
      aiBubbleText: isDarkMode ? 'text-white' : 'text-gray-900',
      
      // Hover states
      hover: isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50',
      hoverSecondary: isDarkMode ? 'hover:bg-gray-600' : 'hover:bg-gray-100',
      
      // Shadow
      shadow: isDarkMode ? 'shadow-lg shadow-black/20' : 'shadow-lg shadow-gray-200/50',
      shadowSm: isDarkMode ? 'shadow-sm shadow-black/10' : 'shadow-sm shadow-gray-200/30',
    }
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};

export default ThemeProvider;