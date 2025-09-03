import React from 'react';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  icon?: React.ComponentType<any> | string;
  status?: 'positive' | 'warning' | 'negative' | 'neutral';
  size?: 'sm' | 'md' | 'lg' | 'small';
  className?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ 
  title, 
  value, 
  subtitle,
  trend,
  icon: Icon,
  status,
  size = 'md',
  className = '' 
}) => {
  const statusColors = {
    positive: 'text-green-600',
    warning: 'text-yellow-600',
    negative: 'text-red-600',
    neutral: 'text-gray-600'
  };

  const sizeClasses = {
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
    small: 'p-3'
  };

  const textClasses = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    small: 'text-lg'
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg ${sizeClasses[size]} ${className}`}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        {Icon && (
          typeof Icon === 'string' ? (
            <i className={`${Icon} text-gray-400 text-lg`}></i>
          ) : (
            <Icon className="text-gray-400 text-lg" />
          )
        )}
      </div>
      
      <div className={`font-bold mb-1 ${status ? statusColors[status] : 'text-gray-900'} ${textClasses[size]}`}>{value}</div>
      
      {subtitle && (
        <p className="text-xs text-gray-500 mb-2">{subtitle}</p>
      )}
      
      {trend && (
        <div className="flex items-center gap-1">
          <span className={`text-xs font-medium ${
            trend.isPositive ? 'text-green-600' : 'text-red-600'
          }`}>
            {trend.isPositive ? '↗' : '↘'} {Math.abs(trend.value)}%
          </span>
          <span className="text-xs text-gray-500">vs période précédente</span>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
