import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import DebugPanel from './components/DebugPanel';
import SingleResult from './components/SingleResult';
import Configuration from './components/Configuration';
import RealtimeResults from './components/RealtimeResults';
import { logger } from './utils/logger';
import { usePolling } from './hooks/usePolling';
import { DebugHelper } from './utils/debugHelper';
import { ToastProvider } from './contexts/ToastContext';

// Utilitaire pour obtenir l'URL de base de l'API selon l'environnement
const getApiBaseUrl = () => {
  // Détection plus robuste de l'environnement de développement
  const hostname = window.location.hostname;
  const port = window.location.port;
  const protocol = window.location.protocol;
  
  // Conditions pour le développement local :
  // 1. Hostname localhost ou 127.0.0.1
  // 2. Port 10000 (serveur de dev React) ou aucun port spécifié avec localhost
  // 3. Protocole HTTP (en dev) vs HTTPS (en prod généralement)
  const isLocalDev = ((hostname === 'localhost' || hostname === '127.0.0.1') && 
                    (port === '10000' || port === '' || !port)) ||
                    (protocol === 'http:' && hostname === 'localhost');
  
  // En développement local, pointer vers le backend sur le port 10000
  // En production, utiliser l'URL relative (même serveur)
  const apiUrl = isLocalDev ? 'http://localhost:10000' : '';
  
  console.log('🌍 API Detection - URL:', apiUrl, 'Environment:', process.env.NODE_ENV, 'IsLocalDev:', isLocalDev);
  console.log('🌍 Location details - Hostname:', hostname, 'Port:', port, 'Protocol:', protocol, 'FullURL:', window.location.href);
  return apiUrl;
};

function App() {
  const [results, setResults] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressMessage, setProgressMessage] = useState('');
  const [realtimeResults, setRealtimeResults] = useState<any[]>([]);
  
  // États pour la navigation
  const [currentView, setCurrentView] = useState<'dashboard' | 'single-result' | 'configuration'>('dashboard');
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [currentRunId, setCurrentRunId] = useState<string | null>(null);
  
  // États pour le polling
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Logger le démarrage de l'app et diagnostiquer les problèmes
  React.useEffect(() => {
    logger.info('APP', '🚀 Application SEO Crawler Pro V2 démarrée');
    
    // Diagnostic automatique au démarrage
    DebugHelper.logSystemInfo();
    
    // Test de connexion API en arrière-plan
    DebugHelper.testApiConnection().then(results => {
      logger.info('APP', '🔍 Résultats test connexion API', results);
      
      const failedTests = results.tests.filter(test => test.status === 'error');
      if (failedTests.length > 0) {
        logger.warn('APP', `⚠️ ${failedTests.length} test(s) de connexion échoué(s)`, failedTests);
      }
    });
  }, []);

  // Gestion des événements de polling (remplace SSE)
  const { stop: stopPolling } = usePolling(sessionId, {
    onMessage: (event) => {
      logger.debug('POLLING', `📥 Event reçu: ${event.type}`, event.data);
      
      switch (event.type) {
        case 'start':
          setProgressMessage('Démarrage de l\'analyse...');
          setProgress(5);
          break;
          
        case 'progress':
          if (event.data.progress) {
            setProgress(event.data.progress);
          }
          if (event.data.message) {
            setProgressMessage(event.data.message);
          }
          if (event.data.runId && !currentRunId) {
            setCurrentRunId(event.data.runId);
          }
          break;
          
        case 'urls_found':
          setProgressMessage(`${event.data.totalUrls} URLs trouvées, analyse en cours...`);
          break;
          
        case 'page_result':
          // Ajouter le résultat en temps réel
          if (event.data.result) {
            setRealtimeResults(prev => [...prev, event.data.result]);
            setProgressMessage(`Analysé: ${event.data.result.url} (${event.data.processed}/${event.data.total})`);
            if (event.data.progress) {
              setProgress(event.data.progress);
            }
          }
          break;
          
        case 'page_error':
          setProgressMessage(`Erreur: ${event.data.url} - ${event.data.error}`);
          break;
          
        case 'summary':
          if (event.data.summary) {
            setSummary(event.data.summary);
          }
          if (event.data.runId && !currentRunId) {
            setCurrentRunId(event.data.runId);
          }
          setProgressMessage('Génération du résumé final...');
          setProgress(95);
          break;
          
        case 'complete':
          // Transferer les résultats temps réel vers les résultats finaux
          setResults(prevResults => {
            const finalResults = realtimeResults.length > 0 ? realtimeResults : prevResults;
            logger.info('APP', '✅ Analyse polling terminée', { 
              pages: finalResults.length,
              runId: currentRunId 
            });
            return finalResults;
          });
          setProgress(100);
          setProgressMessage('Analyse terminée avec succès');
          setLoading(false);
          setIsAnalyzing(false);
          setSessionId(null);
          break;
          
        case 'error':
          setProgressMessage(`Erreur: ${event.data.message}`);
          setLoading(false);
          setIsAnalyzing(false);
          setSessionId(null);
          
          logger.error('APP', '❌ Erreur polling', event.data);
          break;
      }
    },
    onError: (error) => {
      logger.error('POLLING', '❌ Erreur de connexion polling', error);
      setProgressMessage('Erreur de connexion au serveur');
      setLoading(false);
      setIsAnalyzing(false);
      setSessionId(null);
    },
    onComplete: () => {
      logger.info('POLLING', '🔌 Polling terminé');
      setLoading(false);
      setIsAnalyzing(false);
      setSessionId(null);
    }
  });



  const handleAnalyze = async (formData: any) => {
    // Validation des données avant de commencer
    if (!formData.url || !formData.url.trim()) {
      alert('Veuillez saisir une URL valide');
      return;
    }

    setLoading(true);
    setIsAnalyzing(true);
    setProgress(0);
    setProgressMessage('Initialisation de l\'analyse...');
    setResults([]);
    setRealtimeResults([]);
    setSummary(null);
    setCurrentRunId(null);
    
    logger.info('APP', '🚀 Lancement d\'une nouvelle analyse en cours', formData);
    
    try {
      // Étape 1: Créer la session d'analyse
      logger.info('APP', '📡 Création de la session d\'analyse...');
      const apiBaseUrl = getApiBaseUrl();
      
      // Utiliser l'analyse simple au lieu du streaming
      const analysisUrl = `${apiBaseUrl}/api/crawl-simple`;
      logger.info('APP', '📡 URL analyse simple:', analysisUrl);
      
      const analysisResponse = await fetch(analysisUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });

      logger.info('APP', '📡 Réponse analyse reçue', { 
        status: analysisResponse.status,
        ok: analysisResponse.ok,
        url: analysisUrl 
      });

      if (!analysisResponse.ok) {
        let errorMessage = `Erreur HTTP: ${analysisResponse.status}`;
        try {
          const errorData = await analysisResponse.json();
          errorMessage = errorData.error || errorMessage;
        } catch (e) {
          logger.warn('APP', 'Impossible de parser la réponse d\'erreur');
        }
        throw new Error(errorMessage);
      }

      const analysisData = await analysisResponse.json();
      logger.info('APP', '📡 Données analyse reçues', analysisData);
      
      if (analysisData.success && analysisData.runId) {
        setCurrentRunId(analysisData.runId);
        setProgressMessage('Analyse en cours... Veuillez patienter.');
        
        // Polling intelligent pour vérifier le statut
        let pollCount = 0;
        const maxPolls = 240; // 20 minutes maximum (240 * 5s = 1200s)
        
        const pollInterval = setInterval(async () => {
          pollCount++;
          
          try {
            const statusResponse = await fetch(`${apiBaseUrl}/api/runs/${analysisData.runId}`);
            
            if (!statusResponse.ok) {
              logger.warn('APP', `⚠️ Erreur HTTP ${statusResponse.status} lors du polling`);
              
              // Après 5 tentatives infructueuses, arrêter
              if (pollCount > 5) {
                clearInterval(pollInterval);
                setProgressMessage('Erreur de connexion pendant l\'analyse');
                setLoading(false);
                setIsAnalyzing(false);
              }
              return;
            }
            
            const runData = await statusResponse.json();
            logger.debug('APP', `📡 Polling ${pollCount}/${maxPolls}:`, runData);
            
            if (runData.success && runData.data) {
              const run = runData.data;
              
              if (run.status === 'completed') {
                clearInterval(pollInterval);
                setResults(run.results || []);
                setSummary(run.summary);
                setProgress(100);
                setProgressMessage('Analyse terminée avec succès');
                setLoading(false);
                setIsAnalyzing(false);
                logger.info('APP', '✅ Analyse terminée avec succès');
                
              } else if (run.status === 'error') {
                clearInterval(pollInterval);
                const errorMsg = run.errorMessage || 'Erreur d\'analyse inconnue';
                setProgressMessage(`Erreur: ${errorMsg}`);
                setProgress(0);
                setLoading(false);
                setIsAnalyzing(false);
                logger.error('APP', '❌ Erreur d\'analyse:', errorMsg);
                
              } else if (run.status === 'running') {
                // Analyse en cours - mettre à jour les métriques
                const processed = run.processedPages || 0;
                const total = run.maxPages || formData.maxPages || 10;
                const percentage = total > 0 ? Math.min(95, Math.round((processed / total) * 90) + 5) : 50;
                
                setProgress(percentage);
                setProgressMessage(`Analyse en cours... ${processed}/${total} pages`);
                
                // Charger les résultats partiels s'ils existent
                if (run.results && run.results.length > 0) {
                  setRealtimeResults(run.results);
                }
                
              } else {
                // Statut créé ou démarrage
                setProgress(Math.min(pollCount * 2, 30));
                setProgressMessage('Préparation de l\'analyse...');
              }
            } else {
              logger.warn('APP', '⚠️ Réponse de polling invalide:', runData);
            }
            
            // Timeout après le nombre maximum de polls
            if (pollCount >= maxPolls) {
              clearInterval(pollInterval);
              setProgressMessage('Timeout: L\'analyse prend trop de temps');
              setLoading(false);
              setIsAnalyzing(false);
              logger.warn('APP', `⏰ Timeout du polling après ${maxPolls} tentatives`);
            }
            
          } catch (pollError) {
            logger.error('APP', '❌ Erreur polling:', pollError);
            
            // Après 10 erreurs consécutives, arrêter
            if (pollCount > 10) {
              clearInterval(pollInterval);
              setProgressMessage('Erreur de connexion persistante');
              setLoading(false);
              setIsAnalyzing(false);
            }
          }
        }, 5000); // Poll toutes les 5 secondes

        
      } else {
        throw new Error(analysisData.message || 'Erreur lors du lancement de l\'analyse');
      }
    } catch (error) {
      logger.error('APP', '❌ Erreur lors de l\'initialisation de l\'analyse', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
      setProgressMessage(`Erreur: ${errorMessage}`);
      setLoading(false);
      setIsAnalyzing(false);
      
      // Afficher l'erreur à l'utilisateur
      alert(`Erreur de connexion: ${errorMessage}`);
    }
  };



  // Fonction pour sélectionner un run depuis l'historique
  const handleSelectRun = async (run: any) => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/runs/${run.id}`);
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      setResults(data.data.results || []);
      setSummary(data.data.summary || null);
      setCurrentRunId(run.id);
      setCurrentView('dashboard');
      
      logger.info('APP', '✅ Run chargé depuis l\'historique', { runId: run.id });
    } catch (error) {
      logger.error('APP', '❌ Erreur chargement run', error);
      alert('Erreur lors du chargement du run');
    }
  };

  // Fonction pour continuer un run
  const handleContinueRun = async (runId: string) => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/runs/${runId}/continue`, {
        method: 'POST'
      });
      
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      await response.json();
      
      // Pour l'instant, on affiche juste un message de confirmation
      logger.info('APP', '🔄 Continuation du run lancée', { runId });
      alert('La continuation du run a été démarrée. Consultez l\'historique pour voir les résultats.');
      
      setCurrentView('dashboard');
    } catch (error) {
      logger.error('APP', '❌ Erreur continuation run', error);
      alert('Erreur lors de la continuation du run');
    }
  };

  // Fonction pour voir un résultat détaillé
  const handleViewSingleResult = async (resultId: string) => {
    try {
      const response = await fetch(`${getApiBaseUrl()}/api/results/${resultId}`);
      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }
      
      const data = await response.json();
      setSelectedResult(data.data);
      setCurrentView('single-result');
      
      logger.info('APP', '👁️ Résultat détaillé chargé', { resultId });
    } catch (error) {
      logger.error('APP', '❌ Erreur chargement résultat', error);
      alert('Erreur lors du chargement du résultat');
    }
  };

  // Fonction pour arrêter l'analyse en cours
  const handleStopAnalysis = () => {
    if (isAnalyzing) {
      stopPolling();
      setLoading(false);
      setIsAnalyzing(false);
      setSessionId(null);
      setProgressMessage('Analyse interrompue par l\'utilisateur');
      
      logger.info('APP', '⏹️ Analyse interrompue par l\'utilisateur');
    }
  };

  // Fonction pour retourner au dashboard
  const handleBackToDashboard = () => {
    setCurrentView('dashboard');
    setSelectedResult(null);
  };

  // Fonction pour aller à la configuration
  const handleShowConfiguration = () => {
    setCurrentView('configuration');
  };

  // Fonction de rendu selon la vue courante
  const renderCurrentView = () => {
    switch (currentView) {
      case 'single-result':
        return (
          <SingleResult
            result={selectedResult}
            onBack={handleBackToDashboard}
          />
        );
        
      case 'configuration':
        return (
          <div className="min-h-screen bg-gray-50 py-8">
            <div className="max-w-7xl mx-auto px-6">
              <Configuration
                onConfigChange={(config) => {
                  logger.info('APP', '🔧 Configuration mise à jour', config);
                }}
                onBack={handleBackToDashboard}
              />
            </div>
          </div>
        );
        
      default:
        return (
          <div className="min-h-screen bg-gray-50">
            <Dashboard 
              results={results}
              summary={summary}
              loading={loading}
              onAnalyze={handleAnalyze}
              onStopAnalysis={handleStopAnalysis}
              onViewResult={handleViewSingleResult}
              onShowConfiguration={handleShowConfiguration}
              onSelectRun={handleSelectRun}
              onContinueRun={handleContinueRun}
              onConfigChange={(config) => {
                logger.info('APP', '🔧 Configuration mise à jour', config);
              }}
              currentRunId={currentRunId}
              progress={progress}
              progressMessage={progressMessage}
              isAnalyzing={isAnalyzing}
              realtimeResults={realtimeResults}
            />
          </div>
        );
    }
  };

  return (
    <ToastProvider position="top-right">
      <div className="App">
        {renderCurrentView()}
        
        {/* Résultats en temps réel pendant l'analyse */}
        {isAnalyzing && realtimeResults.length > 0 && currentView === 'dashboard' && (
          <div className="fixed bottom-4 right-4 max-w-md z-50">
            <RealtimeResults 
              results={realtimeResults.slice(-5)} // Afficher les 5 derniers résultats
              title="Derniers résultats"
              onResultClick={(result) => {
                // Créer un objet résultat compatible avec SingleResult
                const singleResult = {
                  ...result,
                  id: result.url, // Utiliser l'URL comme ID si pas d'ID
                  seoScore: result.score,
                  // Ajouter d'autres propriétés si nécessaire
                };
                setSelectedResult(singleResult);
                setCurrentView('single-result');
              }}
            />
          </div>
        )}
        
        {/* Panel de debug */}
        <DebugPanel />
      </div>
    </ToastProvider>
  );
}

export default App;
