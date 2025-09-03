import React from 'react';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg' | 'small' | 'large';
  color?: 'blue' | 'gray' | 'white';
  text?: string;
  className?: string;
  variant?: 'spinner' | 'dots' | 'inline';
  message?: string;
  details?: string;
}

const Loader: React.FC<LoaderProps> = ({ 
  size = 'md', 
  color = 'blue', 
  text,
  className = '',
  variant,
  message,
  details
}) => {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
    small: 'w-4 h-4',
    large: 'w-16 h-16'
  };

  const colorClasses = {
    blue: 'text-blue-600',
    gray: 'text-gray-600',
    white: 'text-white'
  };

  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-3 ${className}`}>
        <div className={`animate-spin rounded-full border-2 border-current border-t-transparent ${sizeClasses[size]} ${colorClasses[color]}`} />
        <div>
          {message && <p className="text-sm font-medium text-gray-900">{message}</p>}
          {details && <p className="text-xs text-gray-500">{details}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div className={`animate-spin rounded-full border-2 border-current border-t-transparent ${sizeClasses[size]} ${colorClasses[color]}`} />
      {text && (
        <p className="mt-2 text-sm text-gray-600">{text}</p>
      )}
    </div>
  );
};

export default Loader;
