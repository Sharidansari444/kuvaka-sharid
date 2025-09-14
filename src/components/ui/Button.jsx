import React from 'react';
import { cn } from '../../lib/utils';

const Button = React.forwardRef((
  {
    className,
    variant = 'default',
    size = 'default',
    asChild = false,
    disabled = false,
    loading = false,
    icon,
    children,
    ...props
  },
  ref
) => {
  const baseStyles = [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium',
    'transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2',
    'focus-visible:ring-[#1f6feb] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0d1117]',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:scale-95 transition-transform'
  ].join(' ');

  const variants = {
    default: 'bg-[#238636] text-white hover:bg-[#2ea043] border border-[#238636]',
    destructive: 'bg-red-600 text-white hover:bg-red-700 border border-red-600',
    outline: 'border border-[#30363d] bg-transparent text-[#e6edf3] hover:bg-[#21262d] hover:border-[#1f6feb]',
    secondary: 'bg-[#21262d] text-[#e6edf3] hover:bg-[#30363d] border border-[#30363d]',
    ghost: 'text-[#e6edf3] hover:bg-[#21262d] hover:text-[#e6edf3]',
    link: 'text-[#1f6feb] underline-offset-4 hover:underline',
    primary: 'bg-[#1f6feb] text-white hover:bg-[#1a5cd8] border border-[#1f6feb]',
  };

  const sizes = {
    default: 'h-10 px-4 py-2',
    sm: 'h-9 rounded-md px-3',
    lg: 'h-11 rounded-md px-8',
    icon: 'h-10 w-10',
  };

  const Component = asChild ? React.Fragment : 'button';

  const buttonContent = (
    <>
      {loading && (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {!loading && icon && <span className="w-4 h-4">{icon}</span>}
      {children && <span>{children}</span>}
    </>
  );

  if (asChild) {
    return React.cloneElement(children, {
      className: cn(baseStyles, variants[variant], sizes[size], className),
      ref,
      disabled: disabled || loading,
      ...props,
    });
  }

  return (
    <Component
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      ref={ref}
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      {...props}
    >
      {buttonContent}
    </Component>
  );
});

Button.displayName = 'Button';

export default Button;

// Export button variants for external use
export const buttonVariants = {
  default: 'bg-[#238636] text-white hover:bg-[#2ea043] border border-[#238636]',
  destructive: 'bg-red-600 text-white hover:bg-red-700 border border-red-600',
  outline: 'border border-[#30363d] bg-transparent text-[#e6edf3] hover:bg-[#21262d] hover:border-[#1f6feb]',
  secondary: 'bg-[#21262d] text-[#e6edf3] hover:bg-[#30363d] border border-[#30363d]',
  ghost: 'text-[#e6edf3] hover:bg-[#21262d] hover:text-[#e6edf3]',
  link: 'text-[#1f6feb] underline-offset-4 hover:underline',
  primary: 'bg-[#1f6feb] text-white hover:bg-[#1a5cd8] border border-[#1f6feb]',
};

export const buttonSizes = {
  default: 'h-10 px-4 py-2',
  sm: 'h-9 rounded-md px-3',
  lg: 'h-11 rounded-md px-8',
  icon: 'h-10 w-10',
};