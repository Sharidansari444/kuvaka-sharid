import { useState, useEffect } from 'react';
import { FiSun, FiMoon } from 'react-icons/fi';

const ThemeToggle = () => {
  const [darkMode, setDarkMode] = useState(() => {
    // Check localStorage first, then system preference
    const saved = localStorage.getItem('darkMode');
    if (saved !== null) {
      return saved === 'true';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });
  const [isAnimating, setIsAnimating] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('darkMode', 'true');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('darkMode', 'false');
    }
  }, [darkMode]);

  // Keyboard shortcut: Ctrl+D to toggle dark mode
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.ctrlKey && event.key === 'd') {
        event.preventDefault();
        toggleTheme();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const toggleTheme = () => {
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 600);
    setDarkMode(prevMode => {
      const newMode = !prevMode;
      // Announce to screen readers
      const announcement = `Switched to ${newMode ? 'dark' : 'light'} mode`;
      const ariaLive = document.createElement('div');
      ariaLive.setAttribute('aria-live', 'polite');
      ariaLive.setAttribute('aria-atomic', 'true');
      ariaLive.className = 'sr-only';
      ariaLive.textContent = announcement;
      document.body.appendChild(ariaLive);
      setTimeout(() => document.body.removeChild(ariaLive), 1000);
      return newMode;
    });
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <button
        onClick={toggleTheme}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative p-3 sm:p-4 rounded-2xl bg-white/95 dark:bg-gray-800/95 backdrop-blur-md shadow-lg hover:shadow-2xl transition-all duration-500 ease-out transform hover:scale-110 active:scale-95 focus:outline-none focus:ring-4 focus:ring-blue-500/30 dark:focus:ring-indigo-400/30 overflow-hidden border border-gray-200/50 dark:border-gray-700/50 focus-visible:ring-4 focus-visible:ring-blue-500/50"
        aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
        title={`Switch to ${darkMode ? 'light' : 'dark'} mode`}
      >
        {/* Background gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-indigo-500/10 to-purple-500/10 dark:from-indigo-400/10 dark:via-purple-400/10 dark:to-blue-400/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        
        {/* Icon container with smooth transition */}
        <div className="relative w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
          {/* Sun icon */}
          <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${darkMode ? 'opacity-0 rotate-180 scale-50' : 'opacity-100 rotate-0 scale-100'}`}>
            <FiSun 
              className={`text-amber-500 hover:text-amber-400 text-xl sm:text-2xl transition-all duration-300 ${isAnimating ? 'animate-spin' : ''} ${isHovered ? 'drop-shadow-lg filter brightness-110' : ''}`}
            />
          </div>
          
          {/* Moon icon */}
          <div className={`absolute inset-0 flex items-center justify-center transition-all duration-500 ${darkMode ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-180 scale-50'}`}>
            <FiMoon 
              className={`text-indigo-400 hover:text-indigo-300 text-xl sm:text-2xl transition-all duration-300 ${isAnimating ? 'animate-pulse' : ''} ${isHovered ? 'drop-shadow-lg filter brightness-110' : ''}`}
            />
          </div>
        </div>
        
        {/* Ripple effect on click */}
        {isAnimating && (
          <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/20 to-indigo-500/20 animate-ping"></div>
        )}
      </button>
      
      {/* Tooltip */}
      {isHovered && (
        <div className="absolute top-full right-0 mt-3 px-3 py-2 bg-gray-900/95 dark:bg-gray-100/95 text-white dark:text-gray-900 text-xs sm:text-sm rounded-lg shadow-xl backdrop-blur-sm whitespace-nowrap animate-fadeIn border border-gray-700 dark:border-gray-300">
          <div className="absolute -top-1 right-4 w-2 h-2 bg-gray-900/95 dark:bg-gray-100/95 rotate-45 border-l border-t border-gray-700 dark:border-gray-300"></div>
          <div className="flex flex-col items-center">
            <span>Switch to {darkMode ? 'light' : 'dark'} mode</span>
            <span className="text-xs opacity-75 mt-1">Ctrl+D</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeToggle;