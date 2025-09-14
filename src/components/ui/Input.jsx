import React from 'react';
import { cn } from '../../lib/utils';

const Input = React.forwardRef((
  {
    className,
    type = 'text',
    variant = 'default',
    size = 'default',
    error = false,
    disabled = false,
    leftIcon,
    rightIcon,
    label,
    helperText,
    errorMessage,
    required = false,
    ...props
  },
  ref
) => {
  const baseStyles = [
    'flex w-full rounded-md border bg-transparent px-3 py-2 text-sm',
    'placeholder:text-[#7d8590] focus-visible:outline-none',
    'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1117]',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'transition-colors duration-200'
  ].join(' ');

  const variants = {
    default: [
      'border-[#30363d] text-[#e6edf3] bg-[#0d1117]',
      'focus-visible:border-[#1f6feb] focus-visible:ring-[#1f6feb]',
      'hover:border-[#1f6feb]'
    ].join(' '),
    
    filled: [
      'border-[#30363d] text-[#e6edf3] bg-[#21262d]',
      'focus-visible:border-[#1f6feb] focus-visible:ring-[#1f6feb]',
      'hover:border-[#1f6feb]'
    ].join(' '),
    
    ghost: [
      'border-transparent text-[#e6edf3] bg-transparent',
      'focus-visible:border-[#1f6feb] focus-visible:ring-[#1f6feb]',
      'hover:bg-[#21262d]'
    ].join(' '),
  };

  const sizes = {
    sm: 'h-8 px-2 text-xs',
    default: 'h-10 px-3',
    lg: 'h-12 px-4 text-base',
  };

  const errorStyles = error ? [
    'border-red-500 focus-visible:border-red-500',
    'focus-visible:ring-red-500 text-red-100'
  ].join(' ') : '';

  const inputId = props.id || `input-${Math.random().toString(36).substr(2, 9)}`;

  const inputElement = (
    <div className="relative flex items-center">
      {leftIcon && (
        <div className="absolute left-3 flex items-center pointer-events-none text-[#7d8590]">
          {leftIcon}
        </div>
      )}
      
      <input
        type={type}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          errorStyles,
          leftIcon && 'pl-10',
          rightIcon && 'pr-10',
          className
        )}
        ref={ref}
        disabled={disabled}
        aria-invalid={error}
        aria-describedby={helperText || errorMessage ? `${inputId}-description` : undefined}
        aria-required={required}
        id={inputId}
        {...props}
      />
      
      {rightIcon && (
        <div className="absolute right-3 flex items-center pointer-events-none text-[#7d8590]">
          {rightIcon}
        </div>
      )}
    </div>
  );

  if (label || helperText || errorMessage) {
    return (
      <div className="space-y-2">
        {label && (
          <label
            htmlFor={inputId}
            className={cn(
              'text-sm font-medium text-[#e6edf3]',
              disabled && 'opacity-50',
              error && 'text-red-400'
            )}
          >
            {label}
            {required && <span className="text-red-400 ml-1">*</span>}
          </label>
        )}
        
        {inputElement}
        
        {(helperText || errorMessage) && (
          <p
            id={`${inputId}-description`}
            className={cn(
              'text-xs',
              error ? 'text-red-400' : 'text-[#7d8590]'
            )}
          >
            {error ? errorMessage : helperText}
          </p>
        )}
      </div>
    );
  }

  return inputElement;
});

Input.displayName = 'Input';

export default Input;

// Textarea component
export const Textarea = React.forwardRef((
  {
    className,
    variant = 'default',
    error = false,
    disabled = false,
    label,
    helperText,
    errorMessage,
    required = false,
    rows = 3,
    ...props
  },
  ref
) => {
  const baseStyles = [
    'flex min-h-[80px] w-full rounded-md border bg-transparent px-3 py-2 text-sm',
    'placeholder:text-[#7d8590] focus-visible:outline-none',
    'focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1117]',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'transition-colors duration-200 resize-vertical'
  ].join(' ');

  const variants = {
    default: [
      'border-[#30363d] text-[#e6edf3] bg-[#0d1117]',
      'focus-visible:border-[#1f6feb] focus-visible:ring-[#1f6feb]',
      'hover:border-[#1f6feb]'
    ].join(' '),
    
    filled: [
      'border-[#30363d] text-[#e6edf3] bg-[#21262d]',
      'focus-visible:border-[#1f6feb] focus-visible:ring-[#1f6feb]',
      'hover:border-[#1f6feb]'
    ].join(' '),
  };

  const errorStyles = error ? [
    'border-red-500 focus-visible:border-red-500',
    'focus-visible:ring-red-500 text-red-100'
  ].join(' ') : '';

  const textareaId = props.id || `textarea-${Math.random().toString(36).substr(2, 9)}`;

  const textareaElement = (
    <textarea
      className={cn(
        baseStyles,
        variants[variant],
        errorStyles,
        className
      )}
      ref={ref}
      disabled={disabled}
      aria-invalid={error}
      aria-describedby={helperText || errorMessage ? `${textareaId}-description` : undefined}
      aria-required={required}
      id={textareaId}
      rows={rows}
      {...props}
    />
  );

  if (label || helperText || errorMessage) {
    return (
      <div className="space-y-2">
        {label && (
          <label
            htmlFor={textareaId}
            className={cn(
              'text-sm font-medium text-[#e6edf3]',
              disabled && 'opacity-50',
              error && 'text-red-400'
            )}
          >
            {label}
            {required && <span className="text-red-400 ml-1">*</span>}
          </label>
        )}
        
        {textareaElement}
        
        {(helperText || errorMessage) && (
          <p
            id={`${textareaId}-description`}
            className={cn(
              'text-xs',
              error ? 'text-red-400' : 'text-[#7d8590]'
            )}
          >
            {error ? errorMessage : helperText}
          </p>
        )}
      </div>
    );
  }

  return textareaElement;
});

Textarea.displayName = 'Textarea';