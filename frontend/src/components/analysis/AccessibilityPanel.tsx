import React from 'react';
import StatusIndicator from '../ui/StatusIndicator';

interface AccessibilityPanelProps {
  data?: {
    score?: number;
    issues?: Array<{
      id: string;
      description: string;
      impact: 'low' | 'medium' | 'high';
      help: string;
    }>;
  };
  className?: string;
}

const AccessibilityPanel: React.FC<AccessibilityPanelProps> = ({ 
  data, 
  className = '' 
}) => {
  if (!data) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg p-6 ${className}`}>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Test d'Accessibilité</h3>
        <p className="text-gray-500">Aucune donnée d'accessibilité disponible</p>
      </div>
    );
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600 bg-red-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-blue-600 bg-blue-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className={`bg-white border border-gray-200 rounded-lg p-6 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Test d'Accessibilité</h3>
        {data.score !== undefined && (
          <div className="text-2xl font-bold text-gray-900">{data.score}/100</div>
        )}
      </div>
      
      {data.issues && data.issues.length > 0 ? (
        <div className="space-y-3">
          {data.issues.map((issue) => (
            <div key={issue.id} className="border border-gray-200 rounded-lg p-3">
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm font-medium text-gray-900">{issue.description}</p>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${getImpactColor(issue.impact)}`}>
                  {issue.impact.toUpperCase()}
                </span>
              </div>
              <p className="text-xs text-gray-600">{issue.help}</p>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <StatusIndicator status="success" text="Aucun problème d'accessibilité détecté" />
        </div>
      )}
    </div>
  );
};

export default AccessibilityPanel;
