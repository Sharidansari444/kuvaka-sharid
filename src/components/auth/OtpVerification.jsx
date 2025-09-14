import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import toast from 'react-hot-toast';

import { verifyOtpStart, verifyOtpSuccess, verifyOtpFailure, loginSuccess } from '../../features/auth/authSlice';

// Form validation schema
const otpSchema = z.object({
  otp: z.string().min(6, 'OTP must be 6 digits').max(6),
});

const OtpVerification = () => {
  const [timer, setTimer] = useState(30);
  const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef([]);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isLoading, otpSent } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(otpSchema),
    defaultValues: {
      otp: '',
    },
  });

  // Redirect if OTP not sent
  useEffect(() => {
    const phoneVerification = localStorage.getItem('phoneVerification');
    if (!otpSent && !phoneVerification) {
      navigate('/');
      toast.error('Please request an OTP first');
    }
  }, [otpSent, navigate]);

  // Countdown timer
  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer - 1);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timer]);

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    // Only allow numbers
    if (value && !/^\d+$/.test(value)) return;

    const newOtpValues = [...otpValues];
    newOtpValues[index] = value;
    setOtpValues(newOtpValues);

    // Update the form value
    setValue('otp', newOtpValues.join(''));

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus();
    }
  };

  // Handle key press for backspace
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
      inputRefs.current[index - 1].focus();
    }
  };

  // Handle form submission
  const onSubmit = (data) => {
    dispatch(verifyOtpStart());
    const loadingToast = toast.loading('Verifying OTP...');
    
    // Get stored verification data
    const phoneVerification = JSON.parse(localStorage.getItem('phoneVerification'));
    
    // Simulate OTP verification with setTimeout
    setTimeout(() => {
      try {
        // Check if OTP matches (in a real app, this would be verified on the server)
        if (data.otp === phoneVerification.otp) {
          dispatch(verifyOtpSuccess());
          
          // Mock user data with auth token
          const authData = {
            user: {
              id: '1',
              name: 'John Doe',
              email: 'john@example.com',
              phone: phoneVerification.phoneNumber,
              countryCode: phoneVerification.countryCode,
              avatar: null,
              preferences: {
                theme: 'system',
                notifications: true,
              }
            },
            token: 'mock_jwt_token_' + Date.now(),
            refreshToken: 'mock_refresh_token_' + Date.now()
          };
          
          // Login the user with enhanced data
          dispatch(loginSuccess(authData));
          toast.dismiss(loadingToast);
          toast.success('Welcome back! Login successful.');
          navigate('/dashboard');
        } else {
          dispatch(verifyOtpFailure('Invalid OTP'));
          toast.dismiss(loadingToast);
          toast.error('Invalid OTP. Please try again.');
        }
      } catch (error) {
        dispatch(verifyOtpFailure('Verification failed'));
        toast.dismiss(loadingToast);
        toast.error('Verification failed. Please try again.');
      }
    }, 1500); // Simulate network delay
  };

  // Resend OTP
  const handleResendOtp = () => {
    setTimer(30);
    toast.success('OTP resent successfully!');
  };

  // Auto focus first OTP input
useEffect(() => {
  if (inputRefs.current[0]) {
    inputRefs.current[0].focus();
  }
}, []);

  const buttonClasses =
  "w-40 m-auto my-4 px-6 bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-[20px] border-2 border-black font-medium transition-colors duration-200 disabled:bg-gray-400 disabled:cursor-not-allowed flex justify-center items-center gap-2";



  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-slate-900 dark:to-indigo-950 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-1/2 flex justify-center">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8 sm:p-10 backdrop-blur-sm transform transition-all duration-300 hover:shadow-3xl hover:scale-[1.02]">
        <div className="text-center mb-6 sm:mb-8">
            <div className="w-16 h-16 mx-auto mb-6 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg transform transition-all duration-300 hover:scale-110">
              <span className="text-2xl font-bold text-white">📱</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              OTP Verification 
          </h2>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
            We've sent a 6-digit code to your phone number
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 sm:space-y-6">
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300 mb-4 text-center">
              Enter verification code demo 123456
            </label>
<div className="flex justify-center gap-2">
  {otpValues.map((value, index) => (
    <input
      key={index}
      type="text"
      maxLength="1"
      value={value}
      onChange={(e) => handleOtpChange(index, e.target.value)}
      onKeyDown={(e) => handleKeyDown(index, e)}
      ref={(el) => (inputRefs.current[index] = el)}
      className="w-8 h-8 sm:w-8 sm:h-8 lg:w-10 lg:h-10 min-w-8
           text-center text-lg font-semibold 
           rounded-lg border-[2px] border-gray-300 dark:border-gray-600 
           focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 
           bg-white dark:bg-gray-700 text-gray-900 dark:text-white 
           transition-all duration-300"
      required
    />
  ))}
</div>
            {errors.otp ? (
              <p className="text-red-500 text-xs sm:text-sm mt-3 text-center">{errors.otp.message}</p>
            ) : (
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-3 text-center">Enter the 6-digit code sent to your phone</p>
            )}
          </div>

          <button
            type="submit"
            className={`${buttonClasses}`} 
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-3.5 w-3.5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Verifying...</span>
              </>
          
            ) : (
              <span>Verify OTP</span>
            )}
          </button>
          
        </form>

        <div className="mt-6 sm:mt-8 space-y-4">
          <button
            type="button"
            onClick={handleResendOtp}
            disabled={timer > 0}
            className={` ${buttonClasses} ${
              timer > 0 
                ? 'text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700 cursor-not-allowed' 
                : 'text-blue-600 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 hover:text-blue-700'
            }`}
          >
            {timer > 0 ? `Resend in ${timer}s` : 'Resend OTP'}
          </button>
          
          <div className="text-center">
            <button
              onClick={() => navigate('/')}
              className={`${buttonClasses}`}
            >
              Back to Login
            </button>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};

export default OtpVerification;