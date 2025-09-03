import React from 'react';
import ScoreCard from '../ui/ScoreCard';

interface LighthousePanelProps {
  data?: {
    performance?: number;
    accessibility?: number;
    bestPractices?: number;
    seo?: number;
  };
  className?: string;
}

const LighthousePanel: React.FC<LighthousePanelProps> = ({ 
  data, 
  className = '' 
}) => {
  if (!data) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Audit Lighthouse</h3>
        <p className="text-gray-500">Aucune donnée Lighthouse disponible</p>
      </div>
    );
  }

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-6 ${className}`}>
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Audit Lighthouse</h3>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {data.performance !== undefined && (
          <ScoreCard
            score={data.performance}
            title="Performance"
            subtitle="Core Web Vitals"
          />
        )}
        
        {data.accessibility !== undefined && (
          <ScoreCard
            score={data.accessibility}
            title="Accessibilité"
            subtitle="WCAG Guidelines"
          />
        )}
        
        {data.bestPractices !== undefined && (
          <ScoreCard
            score={data.bestPractices}
            title="Bonnes pratiques"
            subtitle="Web Standards"
          />
        )}
        
        {data.seo !== undefined && (
          <ScoreCard
            score={data.seo}
            title="SEO"
            subtitle="Search Optimization"
          />
        )}
      </div>
    </div>
  );
};

export default LighthousePanel;
