import React, { forwardRef } from 'react';
import { Search, Visibility, VisibilityOff, Error } from '@mui/icons-material';

interface InputProps {
  type?: 'text' | 'email' | 'password' | 'number' | 'url' | 'tel';
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  className?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  type = 'text',
  value,
  onChange,
  placeholder,
  label,
  error,
  disabled = false,
  size = 'md',
  fullWidth = false,
  icon,
  iconPosition = 'left',
  className = ''
}, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  const [isFocused, setIsFocused] = React.useState(false);

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-6 py-4 text-base'
  };

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  const baseClasses = 'border border-gray-300 bg-white text-gray-900 placeholder-gray-500 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent rounded-md';
  
  const stateClasses = disabled
    ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-300'
    : error
    ? 'border-red-600 focus:ring-red-500 focus:border-transparent'
    : isFocused
    ? 'border-blue-500'
    : 'hover:border-blue-300';

  const widthClasses = fullWidth ? 'w-full' : '';

  const handlePasswordToggle = () => {
    setShowPassword(!showPassword);
  };

  const inputType = type === 'password' && showPassword ? 'text' : type;

  const renderIcon = () => {
    if (type === 'password') {
      return (
        <button
          type="button"
          onClick={handlePasswordToggle}
          className="p-1 hover:bg-gray-100 transition-colors"
          disabled={disabled}
        >
          {showPassword ? (
            <VisibilityOff className={`text-gray-600 ${iconSizeClasses[size]}`} />
          ) : (
            <Visibility className={`text-gray-600 ${iconSizeClasses[size]}`} />
          )}
        </button>
      );
    }
    return icon;
  };

  return (
    <div className={`${fullWidth ? 'w-full' : ''} ${className}`}>
      {label && (
        <label className="block text-sm font-bold text-gray-900 mb-2">
          {label}
        </label>
      )}
      
      <div className="relative">
        {icon && iconPosition === 'left' && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
            {icon}
          </div>
        )}
        
        <input
          ref={ref}
          type={inputType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`
            ${baseClasses}
            ${sizeClasses[size]}
            ${stateClasses}
            ${widthClasses}
            ${icon && iconPosition === 'left' ? 'pl-10' : ''}
            ${(icon && iconPosition === 'right') || type === 'password' ? 'pr-10' : ''}
          `.trim()}
        />
        
        {((icon && iconPosition === 'right') || type === 'password') && (
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
            {renderIcon()}
          </div>
        )}
      </div>
      
      {error && (
        <div className="flex items-center gap-2 mt-2 text-red-600 text-sm">
          <Error className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
