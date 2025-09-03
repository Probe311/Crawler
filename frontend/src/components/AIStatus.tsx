import React, { useState, useEffect } from 'react';
import { Loader } from './ui';
import { getApiUrl } from '../config';
import { logger } from '../utils/logger';

interface AIProvider {
  name: string;
  strengths: string[];
  speed: string;
  cost: string;
}

interface AIStatusData {
  total: number;
  active: number;
  providers: AIProvider[];
}

const AIStatus: React.FC = () => {
  const [aiStatus, setAiStatus] = useState<AIStatusData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchAIStatus();
  }, []);

  const fetchAIStatus = async () => {
    logger.info('AI_STATUS', '🤖 Récupération du statut IA');
    
    try {
      const apiUrl = getApiUrl('aiStatus');
      
      // La requête sera automatiquement loggée par l'intercepteur fetch
      const response = await fetch(apiUrl);
      
      if (!response.ok) {
        let errorMessage = `Erreur ${response.status}: ${response.statusText}`;
        const contentType = response.headers.get('content-type');
        
        if (contentType && contentType.includes('application/json')) {
          try {
            const errorData = await response.json();
            errorMessage = errorData.error || errorMessage;
          } catch (parseError) {
            logger.error('AI_STATUS', 'Erreur parsing JSON de l\'erreur', parseError);
            const textError = await response.text();
            errorMessage = `Erreur ${response.status}: ${textError.substring(0, 200)}`;
          }
        } else {
          const textError = await response.text();
          errorMessage = `Erreur ${response.status}: ${textError.substring(0, 200)}`;
        }
        
        throw new Error(errorMessage);
      }
      
      const data = await response.json();
      logger.info('AI_STATUS', 'Statut IA récupéré', {
        success: data.success,
        total: data.data?.total,
        active: data.data?.active,
        providersCount: data.data?.providers?.length || 0
      });
      
      setAiStatus(data.data);
      
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Erreur inconnue';
      logger.error('AI_STATUS', '💥 Erreur lors de la récupération du statut IA', { errorMessage }, err instanceof Error ? err : undefined);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <Loader 
        variant="inline"
        message="Chargement du statut IA..."
        size="small"
        className="border-2 border-gray-300 bg-gray-50 p-4"
      />
    );
  }

  if (error) {
    return (
      <div className="border-2 border-black bg-white p-4">
        <div className="flex items-center gap-3 text-gray-700">
          <i className="icofont-close-circled text-xl text-gray-500"></i>
          <div>
            <p className="font-semibold">Erreur de statut IA</p>
            <p className="text-sm text-gray-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!aiStatus) return null;

  // Version minimaliste : juste un statut avec picto
  return (
    <div className="border-2 border-black bg-white p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="font-bold text-lg">IA</h3>
          <p className="text-sm text-gray-600">Multi-Fournisseurs</p>
        </div>
        <div className="flex items-center gap-2">
          {aiStatus.active === 0 ? (
            <>
              <i className="icofont-close-circled text-red-600 text-xl"></i>
              <span className="text-sm font-semibold text-red-600">Désactivée</span>
            </>
          ) : (
            <>
              <i className="icofont-check-circled text-green-600 text-xl"></i>
              <span className="text-sm font-semibold text-green-600">
                {aiStatus.active} actifs
              </span>
            </>
          )}
        </div>
      </div>
      
      {aiStatus.active === 0 && (
        <div className="mt-3 p-3 border border-gray-300 bg-gray-50">
          <p className="text-sm text-gray-600">
            Configurez vos clés API pour activer l'IA
          </p>
        </div>
      )}
    </div>
  );
};

export default AIStatus;
