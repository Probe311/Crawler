import React, { useState, useEffect } from 'react';
import { CTAButton } from './ui';
import { logger, LogLevel } from '../utils/logger';

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  module: string;
  message: string;
  data?: any;
  error?: Error;
}

const DebugPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filterLevel, setFilterLevel] = useState<LogLevel>(LogLevel.DEBUG);
  const [filterModule, setFilterModule] = useState<string>('');
  const [autoScroll, setAutoScroll] = useState(true);

  useEffect(() => {
    // Vérifier si le panel de debug doit être affiché (seulement en dev ou avec un paramètre URL)
    const shouldShow = process.env.NODE_ENV === 'development' || 
                      new URLSearchParams(window.location.search).has('debug');
    
    if (!shouldShow) return;

    // Mettre à jour les logs périodiquement
    const interval = setInterval(() => {
      const allLogs = logger.getLogs();
      setLogs([...allLogs]);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const filteredLogs = logs.filter(log => {
    if (log.level < filterLevel) return false;
    if (filterModule && !log.module.toLowerCase().includes(filterModule.toLowerCase())) return false;
    return true;
  });

  const getLevelColor = (level: LogLevel): string => {
    switch (level) {
      case LogLevel.DEBUG: return 'text-gray-600 bg-gray-50';
      case LogLevel.INFO: return 'text-blue-600 bg-blue-50';
      case LogLevel.WARN: return 'text-yellow-600 bg-yellow-50';
      case LogLevel.ERROR: return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getLevelName = (level: LogLevel): string => {
    return LogLevel[level];
  };

  const exportLogs = () => {
    const logsJson = logger.exportLogs();
    const blob = new Blob([logsJson], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `debug-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Ne pas afficher le panel en production sauf si explicitement demandé
  if (process.env.NODE_ENV === 'production' && !new URLSearchParams(window.location.search).has('debug')) {
    return null;
  }

  return (
    <>
      {/* Bouton flottant pour ouvrir le panel */}
      <CTAButton
        variant={isOpen ? 'error' : 'secondary'}
        size="lg"
        radius="lg"
        onClick={() => setIsOpen(!isOpen)}
        icon={isOpen ? <i className="icofont-close text-xl" /> : <i className="icofont-bug text-xl" />}
        className={`fixed bottom-4 right-4 z-50 p-3 rounded-full shadow-lg border-2 border-black hover:shadow-xl transition-all`}
      />

      {/* Panel de debug */}
      {isOpen && (
        <div className="fixed inset-0 z-40 bg-black bg-opacity-50">
          <div className="absolute right-0 top-0 h-full w-full max-w-4xl bg-white border-l-2 border-black flex flex-col">
            {/* Header */}
            <div className="p-4 border-b-2 border-black bg-gray-100">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <i className="icofont-bug"></i>
                  Panel de Debug
                </h2>
                <CTAButton
                  variant="outline"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  icon={<i className="icofont-close" />}
                  className="p-2"
                />
              </div>
              
              {/* Contrôles */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">Niveau min:</label>
                  <select
                    value={filterLevel}
                    onChange={(e) => setFilterLevel(Number(e.target.value) as LogLevel)}
                    className="w-full p-2 border border-gray-300"
                  >
                    <option value={LogLevel.DEBUG}>DEBUG</option>
                    <option value={LogLevel.INFO}>INFO</option>
                    <option value={LogLevel.WARN}>WARN</option>
                    <option value={LogLevel.ERROR}>ERROR</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Module:</label>
                  <input
                    type="text"
                    value={filterModule}
                    onChange={(e) => setFilterModule(e.target.value)}
                    placeholder="Filtrer par module..."
                    className="w-full p-2 border border-gray-300"
                  />
                </div>
                
                <div className="flex items-end">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={autoScroll}
                      onChange={(e) => setAutoScroll(e.target.checked)}
                    />
                    <span className="text-sm">Auto-scroll</span>
                  </label>
                </div>
                
                <div className="flex gap-2">
                  <CTAButton
                    variant="error"
                    size="sm"
                    onClick={() => logger.clearLogs()}
                  >
                    Effacer
                  </CTAButton>
                  <CTAButton
                    variant="secondary"
                    size="sm"
                    onClick={exportLogs}
                  >
                    Export
                  </CTAButton>
                </div>
              </div>
              
              {/* Statistiques */}
              <div className="mt-4 text-sm text-gray-600">
                Total: {logs.length} logs | Affichés: {filteredLogs.length} | 
                Erreurs: {logs.filter(l => l.level === LogLevel.ERROR).length}
              </div>
            </div>

            {/* Logs */}
            <div className="flex-1 overflow-y-auto font-mono text-sm">
              {filteredLogs.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <i className="icofont-search-document text-4xl mb-4"></i>
                  <p>Aucun log correspondant aux filtres</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredLogs.map((log, index) => (
                    <div
                      key={index}
                      className={`p-3 border-b border-gray-200 ${getLevelColor(log.level)}`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-xs text-gray-500 min-w-0 flex-shrink-0">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                        <span className={`text-xs px-2 py-1 border font-bold min-w-0 flex-shrink-0 ${getLevelColor(log.level)}`}>
                          {getLevelName(log.level)}
                        </span>
                        <span className="text-xs bg-gray-200 px-2 py-1 border min-w-0 flex-shrink-0">
                          {log.module}
                        </span>
                        <span className="flex-1 min-w-0">
                          {log.message}
                        </span>
                      </div>
                      
                      {log.data && (
                        <div className="mt-2 ml-20 p-2 bg-gray-100 border text-xs overflow-x-auto">
                          <pre>{JSON.stringify(log.data, null, 2)}</pre>
                        </div>
                      )}
                      
                      {log.error && (
                        <div className="mt-2 ml-20 p-2 bg-red-100 border border-red-300 text-xs">
                          <div className="font-bold text-red-700">Error:</div>
                          <div className="text-red-600">{log.error.message}</div>
                          {log.error.stack && (
                            <div className="mt-1 text-xs text-red-500 overflow-x-auto">
                              <pre>{log.error.stack}</pre>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DebugPanel;
