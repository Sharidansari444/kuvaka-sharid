import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkAuthExpiry, checkOtpExpiry, logout } from '../features/auth/authSlice';
import { toast } from 'react-hot-toast';

/**
 * Custom hook to manage authentication persistence and session management
 */
export const useAuthPersistence = () => {
  const dispatch = useDispatch();
  const { isAuthenticated, lastLoginTime, sessionTimeout, otpData } = useSelector(
    (state) => state.auth
  );

  // Check auth expiry on mount and periodically
  useEffect(() => {
    const checkExpiry = () => {
      if (isAuthenticated) {
        dispatch(checkAuthExpiry());
      }
      
      // Check OTP expiry
      if (otpData.expiresAt) {
        dispatch(checkOtpExpiry());
      }
    };

    // Check immediately
    checkExpiry();

    // Set up periodic checks every 5 minutes
    const interval = setInterval(checkExpiry, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [dispatch, isAuthenticated, otpData.expiresAt]);

  // Listen for storage events from other tabs
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === 'user' && !event.newValue && isAuthenticated) {
        // User was logged out in another tab
        dispatch(logout());
        toast.error('You have been logged out from another tab');
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [dispatch, isAuthenticated]);

  // Warn user before session expires
  useEffect(() => {
    if (!isAuthenticated || !lastLoginTime) return;

    const loginTime = new Date(lastLoginTime).getTime();
    const warningTime = loginTime + sessionTimeout - 5 * 60 * 1000; // 5 minutes before expiry
    const now = new Date().getTime();

    if (warningTime > now) {
      const timeoutId = setTimeout(() => {
        toast(
          'Your session will expire in 5 minutes. Please save your work.',
          {
            duration: 10000,
            icon: '⚠️',
          }
        );
      }, warningTime - now);

      return () => clearTimeout(timeoutId);
    }
  }, [isAuthenticated, lastLoginTime, sessionTimeout]);

  // Handle page visibility change
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isAuthenticated) {
        // Page became visible, check auth status
        dispatch(checkAuthExpiry());
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [dispatch, isAuthenticated]);

  return {
    isAuthenticated,
    sessionTimeRemaining: lastLoginTime
      ? Math.max(0, sessionTimeout - (new Date().getTime() - new Date(lastLoginTime).getTime()))
      : 0,
  };
};