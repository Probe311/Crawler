import React from 'react';

interface RealtimeResult {
  url: string;
  title: string;
  score: number;
  timestamp?: string;
  loadTime?: number;
  seoMetrics?: {
    titleLength: number;
    descriptionLength: number;
    h1Count: number;
  };
}

interface RealtimeResultsProps {
  results: RealtimeResult[];
  title?: string;
  onResultClick?: (result: RealtimeResult) => void;
}

const RealtimeResults: React.FC<RealtimeResultsProps> = ({ 
  results, 
  title = "Résultats en temps réel",
  onResultClick
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-black bg-white border-2 border-black';
    if (score >= 80) return 'text-black bg-gray-100 border-2 border-black';
    if (score >= 60) return 'text-black bg-gray-200 border-2 border-black';
    return 'text-black bg-gray-300 border-2 border-black';
  };

  if (results.length === 0) {
    return null;
  }

  return (
    <div className="bg-white border-2 border-black p-6 mb-6">
      <div className="flex items-center gap-3 mb-4">
        <span className="text-xl">📊</span>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <span className="bg-black text-white px-3 py-1 text-sm font-bold">
          {results.length} page{results.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-3 max-h-96 overflow-y-auto">
        {results.map((result, index) => (
          <div
            key={`${result.url}-${index}`}
            className={`p-4 border-2 border-black bg-gray-50 animate-fadeIn ${onResultClick ? 'cursor-pointer hover:bg-gray-100' : ''}`}
            style={{
              animationDelay: `${index * 100}ms`,
              animationFillMode: 'both'
            }}
            onClick={() => onResultClick?.(result)}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2">
                  <div 
                    className={`px-3 py-1 text-sm font-bold ${getScoreColor(result.score)}`}
                  >
                    {result.score}/100
                  </div>
                  {result.loadTime && (
                    <div className="px-2 py-1 bg-gray-200 border-2 border-black text-xs font-bold">
                      {result.loadTime}ms
                    </div>
                  )}
                </div>
                
                <h4 className="font-bold text-gray-900 truncate mb-1">
                  {result.title || 'Sans titre'}
                </h4>
                
                <p className="text-sm text-blue-600 break-all">
                  {result.url}
                </p>
                
                {result.seoMetrics && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <span className="text-xs bg-gray-200 px-2 py-1 border-2 border-black font-bold">
                      Titre: {result.seoMetrics.titleLength} car.
                    </span>
                    <span className="text-xs bg-gray-200 px-2 py-1 border-2 border-black font-bold">
                      Desc: {result.seoMetrics.descriptionLength} car.
                    </span>
                    <span className="text-xs bg-gray-200 px-2 py-1 border-2 border-black font-bold">
                      H1: {result.seoMetrics.h1Count}
                    </span>
                  </div>
                )}
              </div>
              
              <div className="text-right">
                <div className="text-xs text-gray-500">
                  {new Date().toLocaleTimeString()}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RealtimeResults;
