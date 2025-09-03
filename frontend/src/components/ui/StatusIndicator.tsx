import React from 'react';

interface StatusIndicatorProps {
  status: 'success' | 'error' | 'warning' | 'info' | 'loading' | 'good' | 'average' | 'negative' | 'positive' | 'neutral';
  text?: string;
  size?: 'sm' | 'md' | 'lg' | 'small' | 'medium';
  className?: string;
  showLabel?: boolean;
  customLabel?: string;
}

const StatusIndicator: React.FC<StatusIndicatorProps> = ({ 
  status, 
  text, 
  size = 'md',
  className = '',
  showLabel,
  customLabel
}) => {
  const statusConfig = {
    success: {
      color: 'bg-green-500',
      textColor: 'text-green-800',
      bgColor: 'bg-green-100'
    },
    error: {
      color: 'bg-red-500',
      textColor: 'text-red-800',
      bgColor: 'bg-red-100'
    },
    warning: {
      color: 'bg-yellow-500',
      textColor: 'text-yellow-800',
      bgColor: 'bg-yellow-100'
    },
    info: {
      color: 'bg-blue-500',
      textColor: 'text-blue-800',
      bgColor: 'bg-blue-100'
    },
    loading: {
      color: 'bg-gray-500',
      textColor: 'text-gray-800',
      bgColor: 'bg-gray-100'
    },
    good: {
      color: 'bg-green-500',
      textColor: 'text-green-800',
      bgColor: 'bg-green-100'
    },
    average: {
      color: 'bg-yellow-500',
      textColor: 'text-yellow-800',
      bgColor: 'bg-yellow-100'
    },
    negative: {
      color: 'bg-red-500',
      textColor: 'text-red-800',
      bgColor: 'bg-red-100'
    },
    positive: {
      color: 'bg-green-500',
      textColor: 'text-green-800',
      bgColor: 'bg-green-100'
    },
    neutral: {
      color: 'bg-gray-500',
      textColor: 'text-gray-800',
      bgColor: 'bg-gray-100'
    }
  };

  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
    small: 'w-2 h-2',
    medium: 'w-3 h-3'
  };

  const config = statusConfig[status];

  const displayText = customLabel || text;
  const shouldShowLabel = showLabel !== false && displayText;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div className={`${sizeClasses[size]} ${config.color} rounded-full`} />
      {shouldShowLabel && (
        <span className={`text-sm font-medium ${config.textColor}`}>{displayText}</span>
      )}
    </div>
  );
};

export default StatusIndicator;
