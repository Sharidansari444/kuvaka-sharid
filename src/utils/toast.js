import toast from 'react-hot-toast';

// Enhanced toast utility with consistent styling and better UX
const toastConfig = {
  duration: 4000,
  position: 'top-right',
  style: {
    background: 'var(--toast-bg)',
    color: 'var(--toast-color)',
    border: '1px solid var(--toast-border)',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '500',
    padding: '12px 16px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
  },
};

const enhancedToast = {
  success: (message, options = {}) => {
    return toast.success(message, {
      ...toastConfig,
      icon: '✅',
      style: {
        ...toastConfig.style,
        borderColor: '#22c55e',
      },
      ...options,
    });
  },

  error: (message, options = {}) => {
    return toast.error(message, {
      ...toastConfig,
      duration: 6000, // Longer duration for errors
      icon: '❌',
      style: {
        ...toastConfig.style,
        borderColor: '#ef4444',
      },
      ...options,
    });
  },

  loading: (message, options = {}) => {
    return toast.loading(message, {
      ...toastConfig,
      duration: Infinity,
      icon: '⏳',
      style: {
        ...toastConfig.style,
        borderColor: '#3b82f6',
      },
      ...options,
    });
  },

  info: (message, options = {}) => {
    return toast(message, {
      ...toastConfig,
      icon: 'ℹ️',
      style: {
        ...toastConfig.style,
        borderColor: '#3b82f6',
      },
      ...options,
    });
  },

  warning: (message, options = {}) => {
    return toast(message, {
      ...toastConfig,
      icon: '⚠️',
      style: {
        ...toastConfig.style,
        borderColor: '#f59e0b',
      },
      ...options,
    });
  },

  // Custom action toast with button
  withAction: (message, actionText, actionHandler, options = {}) => {
    return toast(message + ' ' + actionText, {
      ...toastConfig,
      duration: 8000,
      ...options,
    });
  },

  // Promise-based toast for async operations
  promise: (promise, messages, options = {}) => {
    return toast.promise(
      promise,
      {
        loading: messages.loading || 'Loading...',
        success: messages.success || 'Success!',
        error: messages.error || 'Something went wrong',
      },
      {
        ...toastConfig,
        ...options,
      }
    );
  },

  // Dismiss specific toast
  dismiss: (toastId) => {
    toast.dismiss(toastId);
  },

  // Dismiss all toasts
  dismissAll: () => {
    toast.dismiss();
  },

  // Update existing toast
  update: (toastId, message, type = 'success') => {
    const updateConfig = {
      id: toastId,
      ...toastConfig,
    };

    switch (type) {
      case 'success':
        return toast.success(message, updateConfig);
      case 'error':
        return toast.error(message, updateConfig);
      case 'loading':
        return toast.loading(message, updateConfig);
      default:
        return toast(message, updateConfig);
    }
  },
};

export default enhancedToast;

// Export individual methods for convenience
export { enhancedToast };

export const {
  success,
  error,
  loading,
  info,
  warning,
  withAction,
  promise,
  dismiss,
  dismissAll,
  update,
} = enhancedToast;