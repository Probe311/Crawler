import React from 'react';

interface ScoreChartProps {
  data: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  title?: string;
  type?: 'bar' | 'radial';
  showValues?: boolean;
  className?: string;
}

const ScoreChart: React.FC<ScoreChartProps> = ({ 
  data, 
  title,
  type = 'bar',
  showValues = true,
  className = '' 
}) => {
  const maxValue = Math.max(...data.map(item => item.value));
  
  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-4 ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      )}
      
      <div className="space-y-3">
        {data.map((item, index) => (
          <div key={index} className="flex items-center gap-3">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-gray-700">{item.label}</span>
                <span className="text-sm font-bold text-gray-900">{item.value}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${item.color}`}
                  style={{ width: `${(item.value / maxValue) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScoreChart;
