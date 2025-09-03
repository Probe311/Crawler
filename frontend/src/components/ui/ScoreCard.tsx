import React from 'react';

interface ScoreCardProps {
  score: number;
  title: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'small';
  className?: string;
}

const ScoreCard: React.FC<ScoreCardProps> = ({ 
  score, 
  title, 
  subtitle,
  size = 'md',
  className = '' 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 60) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 80) return 'Bon';
    if (score >= 60) return 'Moyen';
    return 'Faible';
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
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-medium text-gray-900">{title}</h3>
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getScoreColor(score)}`}>
          {getScoreLabel(score)}
        </span>
      </div>
      <div className={`font-bold text-gray-900 ${textClasses[size]}`}>{score}/100</div>
      {subtitle && (
        <p className="text-xs text-gray-500 mt-1">{subtitle}</p>
      )}
    </div>
  );
};

export default ScoreCard;
