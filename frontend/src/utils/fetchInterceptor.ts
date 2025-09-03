// Intercepteur fetch pour logger automatiquement toutes les requêtes HTTP
import { logger } from './logger';
// import { trackNetworkRequest } from './logger'; // Non utilisé actuellement

// Sauvegarder la fonction fetch originale
const originalFetch = window.fetch;

// Interface pour les options d'interception
interface InterceptorOptions {
  logRequests?: boolean;
  logResponses?: boolean;
  logErrors?: boolean;
  logBodies?: boolean;
  timeout?: number;
}

const defaultOptions: InterceptorOptions = {
  logRequests: true,
  logResponses: true,
  logErrors: true,
  logBodies: true,
  timeout: 1200000 // 2 minutes pour les analyses complètes
};

let interceptorOptions = { ...defaultOptions };

// Fonction pour configurer l'intercepteur
export const configureInterceptor = (options: Partial<InterceptorOptions>) => {
  interceptorOptions = { ...interceptorOptions, ...options };
  logger.info('FETCH_INTERCEPTOR', 'Configuration mise à jour', interceptorOptions);
};

// Intercepteur fetch personnalisé
const interceptedFetch = async (
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
  const method = init?.method || 'GET';
  const headers = init?.headers as Record<string, string> || {};
  
  // Créer un ID unique pour cette requête
  const requestId = Math.random().toString(36).substring(7);
  const startTime = performance.now();
  
  // Logger la requête sortante
  if (interceptorOptions.logRequests) {
    logger.group('FETCH', `🌐 ${method} ${url}`);
    logger.info('FETCH', 'Démarrage de la requête', {
      requestId,
      url,
      method,
      timestamp: new Date().toISOString()
    });
    
    if (headers && Object.keys(headers).length > 0) {
      logger.debug('FETCH', 'Headers de requête', headers);
    }
    
    if (interceptorOptions.logBodies && init?.body) {
      try {
        // Tenter de parser le body s'il s'agit de JSON
        const bodyContent = typeof init.body === 'string' ? init.body : JSON.stringify(init.body);
        try {
          const parsedBody = JSON.parse(bodyContent);
          logger.debug('FETCH', 'Corps de requête (JSON)', parsedBody);
        } catch {
          logger.debug('FETCH', 'Corps de requête (texte)', bodyContent.substring(0, 500));
        }
      } catch (e) {
        logger.debug('FETCH', 'Corps de requête non lisible', typeof init.body);
      }
    }
  }

  try {
    // Ajouter un timeout si configuré
    let fetchPromise = originalFetch(input, init);
    
    if (interceptorOptions.timeout) {
      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(() => {
          reject(new Error(`Timeout de ${interceptorOptions.timeout}ms atteint pour ${url}`));
        }, interceptorOptions.timeout);
      });
      
      fetchPromise = Promise.race([fetchPromise, timeoutPromise]);
    }

    const response = await fetchPromise;
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    // Logger la réponse
    if (interceptorOptions.logResponses) {
      logger.info('FETCH', `📥 Réponse reçue (${duration}ms)`, {
        requestId,
        status: response.status,
        statusText: response.statusText,
        duration,
        ok: response.ok,
        type: response.type,
        redirected: response.redirected,
        url: response.url
      });

      // Logger les headers de réponse
      const responseHeaders = Object.fromEntries(response.headers.entries());
      if (Object.keys(responseHeaders).length > 0) {
        logger.debug('FETCH', 'Headers de réponse', responseHeaders);
      }

      // Logger le type de contenu
      const contentType = response.headers.get('content-type');
      if (contentType) {
        logger.debug('FETCH', 'Type de contenu', contentType);
      }
    }

    // Logger les erreurs HTTP
    if (!response.ok && interceptorOptions.logErrors) {
      logger.error('FETCH', `❌ Erreur HTTP ${response.status}`, {
        requestId,
        url,
        method,
        status: response.status,
        statusText: response.statusText,
        duration
      });

      // Tenter de récupérer le corps d'erreur sans consommer le stream
      if (interceptorOptions.logBodies) {
        try {
          const responseClone = response.clone();
          const contentType = response.headers.get('content-type');
          
          if (contentType && contentType.includes('application/json')) {
            try {
              const errorData = await responseClone.json();
              logger.error('FETCH', 'Données d\'erreur JSON', errorData);
            } catch (parseError) {
              logger.error('FETCH', 'Erreur lors du parsing JSON de l\'erreur', parseError);
            }
          } else {
            try {
              const errorText = await responseClone.text();
              logger.error('FETCH', 'Données d\'erreur texte', errorText.substring(0, 500));
            } catch (parseError) {
              logger.error('FETCH', 'Erreur lors de la lecture du texte d\'erreur', parseError);
            }
          }
        } catch (e) {
          logger.error('FETCH', 'Impossible de lire le corps de l\'erreur', e);
        }
      }
    }

    if (interceptorOptions.logRequests) {
      logger.groupEnd('FETCH', `🌐 ${method} ${url}`);
    }

    return response;

  } catch (error) {
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    // Logger les erreurs de réseau/JavaScript
    if (interceptorOptions.logErrors) {
      logger.error('FETCH', `💥 Erreur de requête (${duration}ms)`, {
        requestId,
        url,
        method,
        duration,
        errorMessage: error instanceof Error ? error.message : 'Erreur inconnue',
        errorType: error instanceof Error ? error.constructor.name : typeof error
      }, error instanceof Error ? error : undefined);
    }

    if (interceptorOptions.logRequests) {
      logger.groupEnd('FETCH', `🌐 ${method} ${url}`);
    }

    // Re-lancer l'erreur
    throw error;
  }
};

// Installer l'intercepteur
export const installFetchInterceptor = () => {
  if (window.fetch === interceptedFetch) {
    logger.warn('FETCH_INTERCEPTOR', 'Intercepteur déjà installé');
    return;
  }

  window.fetch = interceptedFetch;
  logger.info('FETCH_INTERCEPTOR', '✅ Intercepteur fetch installé');
  
  // Exposer les utilitaires de debugging
  (window as any).fetchInterceptor = {
    configure: configureInterceptor,
    getOriginalFetch: () => originalFetch,
    disable: () => {
      window.fetch = originalFetch;
      logger.info('FETCH_INTERCEPTOR', 'Intercepteur désactivé');
    },
    enable: () => {
      window.fetch = interceptedFetch;
      logger.info('FETCH_INTERCEPTOR', 'Intercepteur réactivé');
    }
  };
};

// Désinstaller l'intercepteur
export const uninstallFetchInterceptor = () => {
  window.fetch = originalFetch;
  logger.info('FETCH_INTERCEPTOR', 'Intercepteur fetch désinstallé');
};

// Statistiques de requêtes
let requestStats = {
  total: 0,
  successful: 0,
  failed: 0,
  errors: [] as Array<{ url: string; error: string; timestamp: string }>
};

// Fonction pour obtenir les statistiques
export const getRequestStats = () => ({ ...requestStats });

// Réinitialiser les statistiques
export const resetRequestStats = () => {
  requestStats = {
    total: 0,
    successful: 0,
    failed: 0,
    errors: []
  };
  logger.info('FETCH_INTERCEPTOR', 'Statistiques de requêtes réinitialisées');
};

// Exposer les statistiques globalement
(window as any).requestStats = {
  get: getRequestStats,
  reset: resetRequestStats
};

const fetchInterceptor = {
  install: installFetchInterceptor,
  uninstall: uninstallFetchInterceptor,
  configure: configureInterceptor,
  getStats: getRequestStats,
  resetStats: resetRequestStats
};

export default fetchInterceptor;
