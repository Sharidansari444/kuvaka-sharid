import { createSlice } from '@reduxjs/toolkit';
import { getStorageItem, setStorageItem, removeStorageItem, STORAGE_KEYS } from '../../utils/localStorage';

const initialState = {
  user: getStorageItem(STORAGE_KEYS.USER),
  isAuthenticated: !!getStorageItem(STORAGE_KEYS.USER),
  authToken: getStorageItem(STORAGE_KEYS.AUTH_TOKEN),
  otpData: getStorageItem(STORAGE_KEYS.OTP_DATA, { phoneNumber: '', countryCode: '', expiresAt: null }),
  isLoading: false,
  error: null,
  otpSent: false,
  otpVerified: false,
  lastLoginTime: getStorageItem('lastLoginTime'),
  sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    loginSuccess: (state, action) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user || action.payload;
      state.authToken = action.payload.token;
      state.lastLoginTime = new Date().toISOString();
      state.error = null;
      
      // Persist to localStorage
      setStorageItem(STORAGE_KEYS.USER, state.user);
      setStorageItem(STORAGE_KEYS.AUTH_TOKEN, state.authToken);
      setStorageItem('lastLoginTime', state.lastLoginTime);
      
      // Clear OTP data after successful login
      removeStorageItem(STORAGE_KEYS.OTP_DATA);
      state.otpData = { phoneNumber: '', countryCode: '', expiresAt: null };
    },
    loginFailure: (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      state.authToken = null;
      state.lastLoginTime = null;
      state.otpSent = false;
      state.otpVerified = false;
      state.otpData = { phoneNumber: '', countryCode: '', expiresAt: null };
      
      // Clear all auth-related localStorage
      removeStorageItem(STORAGE_KEYS.USER);
      removeStorageItem(STORAGE_KEYS.AUTH_TOKEN);
      removeStorageItem(STORAGE_KEYS.OTP_DATA);
      removeStorageItem('lastLoginTime');
    },
    sendOtpStart: (state) => {
      state.isLoading = true;
      state.otpSent = false;
      state.error = null;
    },
    sendOtpSuccess: (state, action) => {
      state.isLoading = false;
      state.otpSent = true;
      state.error = null;
      
      // Store OTP data with expiration
      const otpData = {
        phoneNumber: action.payload?.phoneNumber || state.otpData.phoneNumber,
        countryCode: action.payload?.countryCode || state.otpData.countryCode,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(), // 10 minutes
      };
      
      state.otpData = otpData;
      setStorageItem(STORAGE_KEYS.OTP_DATA, otpData);
    },
    sendOtpFailure: (state, action) => {
      state.isLoading = false;
      state.otpSent = false;
      state.error = action.payload;
    },
    verifyOtpStart: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    verifyOtpSuccess: (state) => {
      state.isLoading = false;
      state.otpVerified = true;
      state.error = null;
    },
    verifyOtpFailure: (state, action) => {
      state.isLoading = false;
      state.otpVerified = false;
      state.error = action.payload;
    },
    resetOtpState: (state) => {
      state.otpSent = false;
      state.otpVerified = false;
      state.otpData = { phoneNumber: '', countryCode: '', expiresAt: null };
      removeStorageItem(STORAGE_KEYS.OTP_DATA);
    },
    checkAuthExpiry: (state) => {
      const lastLogin = state.lastLoginTime;
      if (lastLogin) {
        const loginTime = new Date(lastLogin).getTime();
        const now = new Date().getTime();
        
        if (now - loginTime > state.sessionTimeout) {
          // Session expired, logout user
          state.isAuthenticated = false;
          state.user = null;
          state.authToken = null;
          state.lastLoginTime = null;
          
          removeStorageItem(STORAGE_KEYS.USER);
          removeStorageItem(STORAGE_KEYS.AUTH_TOKEN);
          removeStorageItem('lastLoginTime');
        }
      }
    },
    checkOtpExpiry: (state) => {
      const otpData = state.otpData;
      if (otpData.expiresAt) {
        const expiryTime = new Date(otpData.expiresAt).getTime();
        const now = new Date().getTime();
        
        if (now > expiryTime) {
          // OTP expired
          state.otpSent = false;
          state.otpData = { phoneNumber: '', countryCode: '', expiresAt: null };
          removeStorageItem(STORAGE_KEYS.OTP_DATA);
        }
      }
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  sendOtpStart,
  sendOtpSuccess,
  sendOtpFailure,
  verifyOtpStart,
  verifyOtpSuccess,
  verifyOtpFailure,
  resetOtpState,
  checkAuthExpiry,
  checkOtpExpiry,
} = authSlice.actions;

export default authSlice.reducer;