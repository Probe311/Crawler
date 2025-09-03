// Utilitaire de logging centralisé pour le debugging
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3
}

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  data?: any;
  error?: Error;
}

class Logger {
  private logs: LogEntry[] = [];
  private maxLogs = 1000; // Limite pour éviter la surcharge mémoire
  private logLevel: LogLevel = LogLevel.DEBUG;

  constructor() {
    // Exposer le logger globalement pour le debugging
    (window as any).debugLogger = this;
    console.log('🔧 [LOGGER] Logger initialisé - accessible via window.debugLogger');
  }

  private log(level: LogLevel, module: string, message: string, data?: any, error?: Error) {
    if (level < this.logLevel) return;

    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      module,
      message,
      data,
      error
    };

    // Ajouter au stockage interne
    this.logs.push(entry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Log dans la console avec formatage coloré
    const emoji = this.getLevelEmoji(level);
    // const color = this.getLevelColor(level);
    const moduleBadge = `[${module}]`;
    
    if (level >= LogLevel.ERROR) {
      console.error(`${emoji} ${moduleBadge} ${message}`, data || '');
      if (error) {
        console.error('Stack trace:', error);
      }
    } else if (level >= LogLevel.WARN) {
      console.warn(`${emoji} ${moduleBadge} ${message}`, data || '');
    } else {
      console.log(`${emoji} ${moduleBadge} ${message}`, data || '');
    }
  }

  private getLevelEmoji(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG: return '🔍';
      case LogLevel.INFO: return 'ℹ️';
      case LogLevel.WARN: return '⚠️';
      case LogLevel.ERROR: return '❌';
      default: return '📝';
    }
  }

  private getLevelColor(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG: return '#6B7280';
      case LogLevel.INFO: return '#3B82F6';
      case LogLevel.WARN: return '#F59E0B';
      case LogLevel.ERROR: return '#EF4444';
      default: return '#000000';
    }
  }

  debug(module: string, message: string, data?: any) {
    this.log(LogLevel.DEBUG, module, message, data);
  }

  info(module: string, message: string, data?: any) {
    this.log(LogLevel.INFO, module, message, data);
  }

  warn(module: string, message: string, data?: any) {
    this.log(LogLevel.WARN, module, message, data);
  }

  error(module: string, message: string, data?: any, error?: Error) {
    this.log(LogLevel.ERROR, module, message, data, error);
  }

  // Méthodes utilitaires pour le debugging
  getLogs(level?: LogLevel): LogEntry[] {
    if (level !== undefined) {
      return this.logs.filter(log => log.level >= level);
    }
    return [...this.logs];
  }

  getErrorLogs(): LogEntry[] {
    return this.logs.filter(log => log.level === LogLevel.ERROR);
  }

  clearLogs() {
    this.logs = [];
    console.log('🧹 [LOGGER] Logs effacés');
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  setLogLevel(level: LogLevel) {
    this.logLevel = level;
    console.log(`🔧 [LOGGER] Niveau de log changé vers ${LogLevel[level]}`);
  }

  // Groupement de logs pour les opérations complexes
  group(module: string, title: string) {
    console.group(`📁 [${module}] ${title}`);
    this.info(module, `Début du groupe: ${title}`);
  }

  groupEnd(module: string, title: string) {
    this.info(module, `Fin du groupe: ${title}`);
    console.groupEnd();
  }
}

// Instance globale
export const logger = new Logger();

// Fonction utilitaire pour exporter en CSV
export const exportToCSV = (data: any[], filename: string) => {
  if (!data || data.length === 0) {
    logger.warn('EXPORT', 'Aucune donnée à exporter');
    return;
  }

  try {
    // Extraire les en-têtes depuis le premier objet
    const headers = Object.keys(data[0]);
    
    // Créer le contenu CSV
    const csvContent = [
      headers.join(','), // En-têtes
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          // Échapper les guillemets et encapsuler si nécessaire
          if (typeof value === 'string' && (value.includes(',') || value.includes('"') || value.includes('\n'))) {
            return `"${value.replace(/"/g, '""')}"`;
          }
          return value;
        }).join(',')
      )
    ].join('\n');

    // Créer le blob et déclencher le téléchargement
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', filename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      
      logger.info('EXPORT', `Fichier CSV exporté: ${filename}`, { 
        rows: data.length, 
        columns: headers.length 
      });
    } else {
      throw new Error('Le téléchargement de fichiers n\'est pas supporté par ce navigateur');
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.error('EXPORT', 'Erreur lors de l\'export CSV', { filename, error: errorMessage });
    throw error;
  }
};

// Helper pour tracker les requêtes réseau
export const trackNetworkRequest = (
  module: string, 
  url: string, 
  method: string = 'GET',
  body?: any,
  headers?: Record<string, string>
) => {
  const requestId = Math.random().toString(36).substring(7);
  
  logger.group(module, `Requête ${method} ${url}`);
  logger.info(module, `ID de requête: ${requestId}`);
  logger.debug(module, 'URL complète', url);
  logger.debug(module, 'Méthode', method);
  if (headers) logger.debug(module, 'Headers', headers);
  if (body) logger.debug(module, 'Corps de requête', body);
  
  return {
    requestId,
    startTime: performance.now(),
    complete: (response: Response, responseData?: any) => {
      const endTime = performance.now();
      const duration = Math.round(endTime - performance.now());
      
      logger.info(module, `Réponse reçue (${duration}ms)`, {
        requestId,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (responseData) {
        logger.debug(module, 'Données de réponse', responseData);
      }
      
      if (!response.ok) {
        logger.error(module, `Erreur HTTP ${response.status}`, {
          requestId,
          url,
          method,
          status: response.status,
          statusText: response.statusText
        });
      }
      
      logger.groupEnd(module, `Requête ${method} ${url}`);
    },
    error: (error: Error) => {
      const endTime = performance.now();
      const duration = Math.round(endTime - performance.now());
      
      logger.error(module, `Erreur de requête (${duration}ms)`, {
        requestId,
        url,
        method,
        errorMessage: error.message
      }, error);
      
      logger.groupEnd(module, `Requête ${method} ${url}`);
    }
  };
};

// Intercepteur global pour les erreurs non gérées
window.addEventListener('error', (event) => {
  logger.error('GLOBAL', 'Erreur JavaScript non gérée', {
    message: event.message,
    filename: event.filename,
    lineno: event.lineno,
    colno: event.colno
  }, event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  logger.error('GLOBAL', 'Promise rejetée non gérée', {
    reason: event.reason
  });
});

export default logger;
