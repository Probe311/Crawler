import React, { useState } from 'react';
import CrawlerForm from './CrawlerForm';
import ResultsTable from './ResultsTable';
import AIStatus from './AIStatus';
import { Loader, CTAButton } from './ui';
import { exportToCSV } from '../utils/logger';

interface SEOAnalyzerProps {
  onAnalysisComplete?: (results: any) => void;
}

const SEOAnalyzer: React.FC<SEOAnalyzerProps> = ({ onAnalysisComplete }) => {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'analyzer' | 'results'>('analyzer');

  const handleAnalysisSubmit = async (formData: any) => {
    setLoading(true);
    setError(null);
    setResults([]);
    setSummary(null);

    try {
      const response = await fetch('/api/crawl', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Erreur HTTP: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success && data.data) {
        setResults(data.data);
        setSummary(data.summary || null);
        setActiveTab('results');
        
        // Callback optionnel
        if (onAnalysisComplete) {
          onAnalysisComplete(data);
        }
      } else {
        throw new Error(data.error || 'Erreur inconnue lors de l\'analyse');
      }
    } catch (error) {
      console.error('Erreur lors de l\'analyse:', error);
      setError(error instanceof Error ? error.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (results.length > 0) {
      exportToCSV(results, `seo-analysis-${new Date().toISOString().split('T')[0]}.csv`);
    }
  };



  const tabs = [
    { id: 'analyzer', label: 'Analyseur', icon: 'icofont-search-1', description: 'Lancer une nouvelle analyse' },
    { id: 'results', label: 'Résultats', icon: 'icofont-chart-bar-graph', description: 'Voir les résultats détaillés', badge: results.length }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header avec navigation */}
      <div className="bg-white border-b-4 border-black shadow-lg">
        <div className="max-w-7xl mx-auto">
          {/* Titre principal */}
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  🕷️ SEO Crawler Pro
                </h1>
                <p className="text-gray-600 mt-1">
                  Analyse SEO complète avec IA, Lighthouse, et audits d'accessibilité
                </p>
              </div>
              
              {/* Statut global */}
              <div className="hidden md:block">
                <AIStatus />
              </div>
            </div>
          </div>

          {/* Navigation par onglets */}
          <div className="px-6">
            <nav className="flex space-x-8" aria-label="Tabs">
              {tabs.map((tab) => (
                <CTAButton
                  key={tab.id}
                  variant={activeTab === tab.id ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`relative py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-black text-black'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <i className={tab.icon}></i>
                    <span>{tab.label}</span>
                    {tab.badge && tab.badge > 0 && (
                      <span className="ml-2 bg-black text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                        {tab.badge}
                      </span>
                    )}
                  </div>
                  <div className="absolute -bottom-8 left-0 right-0 text-xs text-gray-500 whitespace-nowrap">
                    {tab.description}
                  </div>
                </CTAButton>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Contenu principal */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Onglet Analyseur */}
        {activeTab === 'analyzer' && (
          <div className="space-y-6">
            {/* Bannière d'introduction */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border-2 border-gray-200 rounded-lg p-6">
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                    <i className="icofont-rocket text-white text-xl"></i>
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold text-gray-900 mb-2">
                    Analyseur SEO Avancé
                  </h2>
                  <p className="text-gray-700 mb-4">
                    Obtenez une analyse complète de votre site avec :
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="flex items-center gap-2 text-sm">
                      <i className="icofont-check-circled text-green-600"></i>
                      <span>Audit SEO technique</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <i className="icofont-check-circled text-green-600"></i>
                      <span>Performance Lighthouse</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <i className="icofont-check-circled text-green-600"></i>
                      <span>Accessibilité WCAG</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <i className="icofont-check-circled text-green-600"></i>
                      <span>Analyse IA avancée</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Formulaire d'analyse */}
            <div className="bg-white border-2 border-black rounded-lg">
              <CrawlerForm 
                onSubmit={handleAnalysisSubmit} 
                loading={loading}
              />
            </div>

            {/* Spinner de chargement */}
            {loading && (
              <Loader 
                variant="spinner"
                message="Analyse en cours... Cela peut prendre quelques minutes."
                details="Vérification du sitemap, audit Lighthouse, analyse d'accessibilité..."
                size="large"
              />
            )}

            {/* Erreur */}
            {error && (
              <div className="bg-red-50 border-2 border-red-200 rounded-lg p-6">
                <div className="flex items-center gap-3">
                  <i className="icofont-exclamation-triangle text-red-600 text-xl"></i>
                  <div>
                    <h3 className="font-bold text-red-800">Erreur d'analyse</h3>
                    <p className="text-red-700 mt-1">{error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Onglet Résultats */}
        {activeTab === 'results' && (
          <div className="space-y-6">
            {/* Actions sur les résultats */}
            {results.length > 0 && (
              <div className="bg-white border-2 border-black rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-lg">Actions sur les résultats</h3>
                    <p className="text-gray-600 text-sm">Exportez ou partagez vos résultats d'analyse</p>
                  </div>
                  <div className="flex gap-3">
                    <CTAButton
                      variant="secondary"
                      size="md"
                      onClick={handleExportCSV}
                      icon={<i className="icofont-download" />}
                    >
                      Exporter CSV
                    </CTAButton>
                    <CTAButton
                      variant="outline"
                      size="md"
                      onClick={() => setActiveTab('analyzer')}
                      icon={<i className="icofont-plus" />}
                    >
                      Nouvelle analyse
                    </CTAButton>
                  </div>
                </div>
              </div>
            )}

            {/* Résultats */}
            <ResultsTable 
              results={results} 
              loading={loading}
              summary={summary}
            />
          </div>
        )}


      </div>

      {/* Footer */}
      <footer className="bg-white border-t-2 border-black mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              SEO Crawler Pro - Analyse SEO avancée avec IA
            </div>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>Powered by</span>
              <div className="flex items-center gap-2">
                <i className="icofont-speed-meter"></i>
                <span>Lighthouse</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="icofont-eye-alt"></i>
                <span>axe-core</span>
              </div>
              <div className="flex items-center gap-2">
                <i className="icofont-brain"></i>
                <span>AI</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SEOAnalyzer;
