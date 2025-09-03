import { useEffect, useRef, useCallback } from 'react';
import { logger } from '../utils/logger';

export interface PollingEvent {
  type: string;
  data: any;
}

export interface PollingOptions {
  onMessage?: (event: PollingEvent) => void;
  onError?: (error: any) => void;
  onComplete?: () => void;
  interval?: number; // Intervalle en ms entre les polls
}

export const usePolling = (sessionId: string | null, options: PollingOptions = {}) => {
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isPollingRef = useRef(false);
  const { onMessage, onError, onComplete, interval = 2000 } = options;

  // Fonction pour obtenir l'URL de base API
  const getApiBaseUrl = () => {
    const hostname = window.location.hostname;
    const port = window.location.port;
    const protocol = window.location.protocol;
    
    const isLocalDev = ((hostname === 'localhost' || hostname === '127.0.0.1') && 
                      (port === '3001' || port === '' || !port)) ||
                      (protocol === 'http:' && hostname === 'localhost');
    
    return isLocalDev ? 'http://localhost:10000' : '';
  };

  const stop = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
      isPollingRef.current = false;
      logger.info('POLLING', '⏹️ Polling arrêté');
    }
  }, []);

  const pollData = useCallback(async () => {
    if (!sessionId || !isPollingRef.current) {
      return;
    }

    try {
      const apiBaseUrl = getApiBaseUrl();
      const url = `${apiBaseUrl}/api/crawl-stream/${sessionId}/status`;
      
      logger.debug('POLLING', `📡 Poll vers: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (!response.ok) {
        if (response.status === 404) {
          // Session terminée ou non trouvée
          logger.info('POLLING', '✅ Session terminée');
          stop();
          onComplete?.();
          return;
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.events && Array.isArray(data.events)) {
        // Traiter tous les événements reçus
        data.events.forEach((event: PollingEvent) => {
          logger.debug('POLLING', `📥 Event: ${event.type}`, event.data);
          onMessage?.(event);
        });
      }

      // Vérifier si l'analyse est terminée
      if (data.status === 'completed' || data.status === 'error') {
        logger.info('POLLING', `✅ Analyse terminée avec statut: ${data.status}`);
        stop();
        onComplete?.();
      }

    } catch (error) {
      logger.error('POLLING', '❌ Erreur polling:', error);
      onError?.(error);
      
      // En cas d'erreur, on peut continuer à essayer quelques fois
      // mais pas indéfiniment pour éviter de spammer le serveur
    }
  }, [sessionId, onMessage, onError, onComplete, stop]);

  const start = useCallback(() => {
    if (!sessionId) {
      logger.warn('POLLING', '⚠️ Impossible de démarrer le polling sans sessionId');
      return;
    }

    stop(); // Arrêter tout polling existant
    
    isPollingRef.current = true;
    logger.info('POLLING', `🔄 Démarrage polling pour session: ${sessionId}`);
    
    // Premier poll immédiat
    pollData();
    
    // Puis polls réguliers
    intervalRef.current = setInterval(pollData, interval);
  }, [sessionId, pollData, interval, stop]);

  useEffect(() => {
    if (sessionId) {
      start();
    } else {
      stop();
    }

    return () => {
      stop();
    };
  }, [sessionId, start, stop]);

  return {
    start,
    stop,
    isPolling: !!intervalRef.current
  };
};
