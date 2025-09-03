import { useEffect, useRef, useCallback } from 'react';
import { logger } from '../utils/logger';

export interface SSEEvent {
  type: string;
  data: any;
}

export interface SSEOptions {
  onOpen?: () => void;
  onMessage?: (event: SSEEvent) => void;
  onError?: (error: Event) => void;
  onClose?: () => void;
}

export const useSSE = (url: string | null, options: SSEOptions = {}) => {
  const eventSourceRef = useRef<EventSource | null>(null);
  const { onOpen, onMessage, onError, onClose } = options;

  const disconnect = useCallback(() => {
    if (eventSourceRef.current) {
      logger.info('SSE', `🔌 Fermeture connexion SSE (état: ${eventSourceRef.current.readyState})`);
      eventSourceRef.current.close();
      eventSourceRef.current = null;
      logger.info('SSE', 'Connexion fermée');
    }
  }, []);

  const connect = useCallback(() => {
    if (!url) return;

    disconnect(); // Fermer la connexion existante si elle existe

    logger.info('SSE', `🔌 Connexion SSE vers: ${url}`);
    
    try {
      eventSourceRef.current = new EventSource(url);

      eventSourceRef.current.onopen = () => {
        logger.info('SSE', '✅ Connexion SSE établie');
        onOpen?.();
      };

      eventSourceRef.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          logger.debug('SSE', `📥 Message reçu: ${event.type}`, data);
          onMessage?.({ type: event.type || 'message', data });
        } catch (error) {
          logger.error('SSE', 'Erreur parsing message SSE', error);
        }
      };

      eventSourceRef.current.onerror = (error) => {
        logger.error('SSE', '❌ Erreur SSE', error);
        
        // Vérifier le status de la connexion
        if (eventSourceRef.current?.readyState === EventSource.CLOSED) {
          logger.error('SSE', '🔴 Connexion fermée par le serveur');
          // Ne pas appeler onError immédiatement en cas de fermeture normale
          setTimeout(() => {
            onError?.(error);
          }, 1000);
        } else if (eventSourceRef.current?.readyState === EventSource.CONNECTING) {
          logger.warn('SSE', '🟡 Tentative de reconnexion...');
          // Attendre un peu avant de signaler l'erreur pour laisser la reconnexion s'effectuer
          setTimeout(() => {
            if (eventSourceRef.current?.readyState === EventSource.CONNECTING) {
              logger.error('SSE', '❌ Échec de reconnexion après délai');
              onError?.(error);
            }
          }, 3000);
        } else {
          onError?.(error);
        }
      };

      // Écouter les événements personnalisés
      const eventTypes = ['start', 'progress', 'urls_found', 'page_result', 'page_error', 'summary', 'complete', 'error'];
      
      eventTypes.forEach(eventType => {
        eventSourceRef.current?.addEventListener(eventType, (event: any) => {
          try {
            const data = JSON.parse(event.data);
            logger.debug('SSE', `📥 Event ${eventType}:`, data);
            onMessage?.({ type: eventType, data });
          } catch (error) {
            logger.error('SSE', `Erreur parsing event ${eventType}`, error);
          }
        });
      });

    } catch (error) {
      logger.error('SSE', 'Erreur lors de la création de EventSource', error);
    }

  }, [url]);

  useEffect(() => {
    if (url) {
      logger.info('SSE', `Initialisation connexion pour URL: ${url}`);
      connect();
    } else {
      logger.info('SSE', 'URL null, pas de connexion');
    }

    return () => {
      logger.info('SSE', 'Nettoyage useEffect SSE');
      disconnect();
      if (onClose) {
        onClose();
      }
    };
  }, [url, connect, disconnect, onClose, onOpen, onMessage, onError]); // Inclure toutes les dépendances

  return {
    connect,
    disconnect,
    isConnected: !!eventSourceRef.current
  };
};
