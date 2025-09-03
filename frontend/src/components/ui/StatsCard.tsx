import React from 'react';

interface StatsCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: 'blue' | 'green' | 'red' | 'yellow';
  percentage?: string;
  className?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  subtitle,
  icon: Icon,
  color,
  percentage,
  className = '' 
}) => {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-green-50 text-green-600 border-green-100',
    red: 'bg-red-50 text-red-600 border-red-100',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-100'
  };

  const percentageColors = {
    blue: 'bg-blue-100 text-blue-700',
    green: 'bg-green-100 text-green-700',
    red: 'bg-red-100 text-red-700',
    yellow: 'bg-yellow-100 text-yellow-700'
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-all duration-200 p-6 ${className}`}>
      <div className="flex flex-col">
        <div className="flex items-center gap-3 mb-3">
          <div className={`w-10 h-10 text-lg rounded-lg flex items-center justify-center ${colorClasses[color]}`}>
            <Icon className="text-lg" />
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-gray-700 text-sm">{title}</h3>
            <p className="text-gray-500 font-bold text-sm">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="font-bold text-gray-900 text-2xl">{value}</div>
          {percentage && (
            <div className={`px-2 py-1 rounded-lg text-xs font-medium ${percentageColors[color]}`}>
              {percentage}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
