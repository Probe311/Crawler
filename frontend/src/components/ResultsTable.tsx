import React, { useState } from 'react';
import { ScoreCard, StatusIndicator, MetricCard, Loader, EmptyState, CTAButton } from './ui';
import ScoreChart from './charts/ScoreChart';
import LighthousePanel from './analysis/LighthousePanel';
import AccessibilityPanel from './analysis/AccessibilityPanel';

interface CoreWebVitalsMetric {
  value: string | null;
  numericValue: number | null;
  score: number | null;
  category: string;
}

interface CoreWebVitals {
  strategy: string;
  loadingExperience?: {
    id: string;
    metrics: {
      CUMULATIVE_LAYOUT_SHIFT_SCORE?: CoreWebVitalsMetric;
      FIRST_CONTENTFUL_PAINT_MS?: CoreWebVitalsMetric;
      FIRST_INPUT_DELAY_MS?: CoreWebVitalsMetric;
      LARGEST_CONTENTFUL_PAINT_MS?: CoreWebVitalsMetric;
    };
    overall_category: string;
  };
  originLoadingExperience?: {
    id: string;
    metrics: {
      CUMULATIVE_LAYOUT_SHIFT_SCORE?: CoreWebVitalsMetric;
      FIRST_CONTENTFUL_PAINT_MS?: CoreWebVitalsMetric;
      FIRST_INPUT_DELAY_MS?: CoreWebVitalsMetric;
      LARGEST_CONTENTFUL_PAINT_MS?: CoreWebVitalsMetric;
    };
    overall_category: string;
  };
  error?: string;
}

interface CrawlResult {
  url: string;
  title: string;
  description: string;
  score: number;
  statusIndicator: string;
  emoji: string;
  seoMetrics: {
    title: { length: number; text: string };
    description: { length: number; text: string };
    h1Count: number;
    h1Texts: string[];
    metaRobots: string;
    canonical: string;
    hreflang: string[];
    openGraph: any;
    twitterCard: any;
    structuredData: any[];
    scoreBreakdown: {
      total: number;
      meta: number;
      content: number;
      technical: number;
      ux: number;
      images: number;
      links: number;
    };
  };
  detailedRecommendations: Array<{
    type: string;
    priority: string;
    title: string;
    description: string;
    action: string;
  }>;
  coreWebVitals?: CoreWebVitals;
  advancedAnalytics?: {
    lighthouse?: any;
    accessibility?: any;
    colorContrast?: any;
    searchConsole?: any;
    clarity?: any;
  };
  consolidatedScores?: {
    individual: {
      seo: number;
      performance: number;
      accessibility: number;
      contrast: number;
    };
    global: number;
    weights: any;
    breakdown: any;
  };
  aiInsights?: {
    searchIntent: {
      intent: string;
      confidence: number;
      contentType: string;
      targetAudience?: string;
    };
    contentQuality: {
      score: number;
      strengths: string[];
      improvements: string[];
      readabilityScore?: number;
    };
    titleOptimization?: {
      suggestions: string[];
      currentScore: number;
      optimizedVersions: Array<{
        title: string;
        score: number;
        reasoning: string;
      }>;
    };
    providersUsed?: string[];
  };
  contentStructure?: any;
  technicalSEO?: any;
  uxMetrics?: any;
  contentAnalysis?: any;
  imageAnalysis?: any;
  linkAnalysis?: any;
}

interface ResultsTableV2Props {
  results: CrawlResult[];
  loading?: boolean;
  summary?: any;
}

const ResultsTable: React.FC<ResultsTableV2Props> = ({ results, loading = false, summary }) => {
  const [expandedCard, setExpandedCard] = useState<number | null>(null);
  const [selectedView, setSelectedView] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'score' | 'url' | 'title'>('score');
  const [filterStatus, setFilterStatus] = useState<'all' | 'excellent' | 'good' | 'average' | 'poor'>('all');

  // Tri et filtrage des résultats
  const sortedAndFilteredResults = results
    .filter(result => {
      if (filterStatus === 'all') return true;
      return result.statusIndicator === filterStatus;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return b.score - a.score;
        case 'url':
          return a.url.localeCompare(b.url);
        case 'title':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  // Statistiques globales calculées
  const globalStats = {
    averageScore: results.length > 0 ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length) : 0,
    distribution: {
      excellent: results.filter(r => r.score >= 90).length,
      good: results.filter(r => r.score >= 80 && r.score < 90).length,
      average: results.filter(r => r.score >= 60 && r.score < 80).length,
      poor: results.filter(r => r.score < 60).length
    },
    aiAnalyses: results.filter(r => r.aiInsights?.providersUsed && r.aiInsights.providersUsed.length > 0).length,
    coreWebVitals: results.filter(r => r.coreWebVitals && !r.coreWebVitals.error).length,
          advancedAnalytics: results.filter(r => r.advancedAnalytics && typeof r.advancedAnalytics === 'object' && !('error' in r.advancedAnalytics)).length,
    globalConsolidated: results.filter(r => r.consolidatedScores).length > 0 ? 
      Math.round(results.filter(r => r.consolidatedScores).reduce((sum, r) => sum + r.consolidatedScores!.global, 0) / results.filter(r => r.consolidatedScores).length) 
      : 0
  };

  // Données pour les graphiques
  const chartData = [
    { category: 'SEO', score: globalStats.averageScore, icon: 'icofont-search-1', color: '#3b82f6' },
    { category: 'Performance', score: globalStats.averageScore, icon: 'icofont-dashboard', color: '#10b981' },
    { category: 'Accessibilité', score: globalStats.averageScore, icon: 'icofont-eye-alt', color: '#8b5cf6' },
    { category: 'Global', score: globalStats.globalConsolidated, icon: 'icofont-chart-pie', color: '#f59e0b' }
  ];

  if (loading) {
    return (
      <Loader 
        variant="spinner"
        message="Analyse en cours"
        details="Traitement des données et génération du rapport"
        size="large"
      />
    );
  }

  if (results.length === 0) {
    return (
      <EmptyState 
        icon="icofont-search-document"
        title="Aucun résultat"
        description="Lancez une analyse pour voir les résultats"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header avec statistiques */}
      <div className="bg-white border-2 border-black">
        <div className="border-b border-gray-300 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">
              Rapport d'Analyse SEO - {results.length} page{results.length > 1 ? 's' : ''}
            </h2>
            <div className="flex items-center gap-4">
              {/* Boutons de vue */}
              <div className="flex border border-gray-300 rounded">
                <CTAButton
                  variant={selectedView === 'grid' ? 'primary' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedView('grid')}
                  icon={<i className="icofont-layout" />}
                  className="rounded-none border-r border-gray-300"
                >
                  Grille
                </CTAButton>
                <CTAButton
                  variant={selectedView === 'grid' ? 'ghost' : 'primary'}
                  size="sm"
                  onClick={() => setSelectedView('list')}
                  icon={<i className="icofont-list" />}
                  className="rounded-none"
                >
                  Liste
                </CTAButton>
              </div>

              {/* Tri */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="border border-gray-300 rounded px-3 py-1 text-sm"
              >
                <option value="score">Trier par score</option>
                <option value="url">Trier par URL</option>
                <option value="title">Trier par titre</option>
              </select>

              {/* Filtre */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="border border-gray-300 rounded px-3 py-1 text-sm"
              >
                <option value="all">Tous les résultats</option>
                <option value="excellent">Excellent (90+)</option>
                <option value="good">Bon (80-89)</option>
                <option value="average">Moyen (60-79)</option>
                <option value="poor">Faible (&lt;60)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Statistiques globales */}
        <div className="p-4 bg-gray-50">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
            <MetricCard
              title="Score moyen"
              value={globalStats.averageScore}
              icon="icofont-chart-pie"
              status={globalStats.averageScore >= 80 ? 'positive' : globalStats.averageScore >= 60 ? 'warning' : 'negative'}
              size="small"
            />
            <MetricCard
              title="Excellent"
              value={globalStats.distribution.excellent}
              subtitle="Score ≥ 90"
              icon="icofont-star"
              status="positive"
              size="small"
            />
            <MetricCard
              title="Bon"
              value={globalStats.distribution.good}
              subtitle="Score 80-89"
              icon="icofont-thumbs-up"
              status="neutral"
              size="small"
            />
            <MetricCard
              title="Moyen"
              value={globalStats.distribution.average}
              subtitle="Score 60-79"
              icon="icofont-warning"
              status="warning"
              size="small"
            />
            <MetricCard
              title="Faible"
              value={globalStats.distribution.poor}
              subtitle="Score < 60"
              icon="icofont-exclamation-triangle"
              status="negative"
              size="small"
            />
            <MetricCard
              title="Analyses IA"
              value={globalStats.aiAnalyses}
              icon="icofont-brain"
              status="neutral"
              size="small"
            />
            <MetricCard
              title="Core Web Vitals"
              value={globalStats.coreWebVitals}
              icon="icofont-speed-meter"
              status="neutral"
              size="small"
            />
            <MetricCard
              title="Score global"
              value={globalStats.globalConsolidated || 'N/A'}
              icon="icofont-chart-pie"
              status={globalStats.globalConsolidated >= 80 ? 'positive' : globalStats.globalConsolidated >= 60 ? 'warning' : 'negative'}
              size="small"
            />
          </div>
        </div>

        {/* Graphique des scores */}
        <div className="p-4">
          <ScoreChart
            data={chartData.map(item => ({
              label: item.category,
              value: item.score,
              color: item.color
            }))}
            title="Répartition des scores"
            type="radial"
            showValues={true}
          />
        </div>
      </div>

      {/* Résultats */}
      <div className={selectedView === 'grid' ? 'grid grid-cols-1 lg:grid-cols-2 gap-6' : 'space-y-4'}>
        {sortedAndFilteredResults.map((result, index) => (
          <div key={index} className="bg-white border-2 border-black">
            {/* En-tête de la carte */}
            <div className="border-b border-gray-300 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <StatusIndicator status={result.statusIndicator as any} size="medium" />
                    <ScoreCard
                      title=""
                      score={result.score}
                      size="small"
                      className="flex-shrink-0"
                    />
                    {result.consolidatedScores && (
                      <ScoreCard
                        title="Global"
                        score={result.consolidatedScores.global}
                        size="small"
                        className="flex-shrink-0"
                      />
                    )}
                  </div>
                  
                  <h3 className="font-bold text-lg truncate" title={result.title}>
                    {result.title || 'Titre manquant'}
                  </h3>
                  <p className="text-sm text-gray-600 truncate" title={result.url}>
                    <i className="icofont-link mr-1"></i>
                    {result.url}
                  </p>
                  
                  {result.description && (
                    <p className="text-sm text-gray-700 mt-2 line-clamp-2">
                      {result.description}
                    </p>
                  )}
                </div>

                <CTAButton
                  variant="outline"
                  size="sm"
                  onClick={() => setExpandedCard(expandedCard === index ? null : index)}
                  icon={<i className={`icofont-${expandedCard === index ? 'minus' : 'plus'}`} />}
                  className="ml-4 p-2"
                />
              </div>
            </div>

            {/* Métriques rapides */}
            <div className="p-4 bg-gray-50">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="text-center">
                  <div className={`text-lg font-bold ${
                    result.seoMetrics.title.length >= 30 && result.seoMetrics.title.length <= 60 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.seoMetrics.title.length}
                  </div>
                  <div className="text-xs text-gray-600">Titre</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold ${
                    result.seoMetrics.description.length >= 120 && result.seoMetrics.description.length <= 160 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.seoMetrics.description.length}
                  </div>
                  <div className="text-xs text-gray-600">Description</div>
                </div>
                <div className="text-center">
                  <div className={`text-lg font-bold ${
                    result.seoMetrics.h1Count === 1 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {result.seoMetrics.h1Count}
                  </div>
                  <div className="text-xs text-gray-600">H1</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">
                    {result.detailedRecommendations?.length || 0}
                  </div>
                  <div className="text-xs text-gray-600">Recommandations</div>
                </div>
              </div>
            </div>

            {/* Recommandations rapides */}
            {result.detailedRecommendations && result.detailedRecommendations.length > 0 && (
              <div className="p-4 border-t border-gray-300">
                <h4 className="font-medium mb-2 text-sm">🎯 Recommandations prioritaires</h4>
                <div className="space-y-2">
                  {result.detailedRecommendations.slice(0, 3).map((rec, recIndex) => (
                    <div key={recIndex} className="flex items-center gap-2 text-sm">
                      <StatusIndicator 
                        status={rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'average' : 'good'}
                        size="small"
                        showLabel={false}
                      />
                      <span className="text-gray-700">{rec.title}</span>
                    </div>
                  ))}
                  {result.detailedRecommendations.length > 3 && (
                    <div className="text-xs text-gray-500">
                      +{result.detailedRecommendations.length - 3} autre(s)
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Section étendue */}
            {expandedCard === index && (
              <div className="border-t border-gray-300">
                <div className="p-6 space-y-6">
                  {/* Onglets pour les analyses détaillées */}
                  <div className="space-y-4">
                    {/* Lighthouse Panel */}
                    {result.advancedAnalytics?.lighthouse && (
                      <LighthousePanel data={result.advancedAnalytics.lighthouse} />
                    )}

                    {/* Accessibility Panel */}
                    {result.advancedAnalytics?.accessibility && (
                      <AccessibilityPanel data={result.advancedAnalytics.accessibility} />
                    )}

                    {/* Breakdown détaillé des scores */}
                    {result.seoMetrics.scoreBreakdown && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-bold mb-3">📊 Répartition détaillée du score SEO</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          {Object.entries(result.seoMetrics.scoreBreakdown).map(([category, score]) => {
                            if (category === 'total') return null;
                            return (
                              <ScoreCard
                                key={category}
                                title={category.charAt(0).toUpperCase() + category.slice(1)}
                                score={score as number}
                                size="small"
                              />
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Core Web Vitals */}
                    {result.coreWebVitals && !result.coreWebVitals.error && (
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <h4 className="font-bold mb-3 flex items-center gap-2">
                          <i className="icofont-dashboard text-blue-600"></i>
                          Core Web Vitals
                        </h4>
                        {result.coreWebVitals.loadingExperience && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {Object.entries(result.coreWebVitals.loadingExperience.metrics).map(([metric, data]) => (
                              <MetricCard
                                key={metric}
                                title={metric.replace(/_/g, ' ')}
                                value={data?.value || 'N/A'}
                                status={data?.category === 'FAST' ? 'positive' : data?.category === 'AVERAGE' ? 'warning' : 'negative'}
                                size="small"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Insights IA */}
                    {result.aiInsights && (
                      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                        <h4 className="font-bold mb-3 flex items-center gap-2">
                          <i className="icofont-brain text-purple-600"></i>
                          Insights Intelligence Artificielle
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {result.aiInsights.searchIntent && (
                            <div>
                              <h5 className="font-medium mb-2">Intention de recherche</h5>
                              <div className="text-sm space-y-1">
                                <div>Type: <span className="font-medium">{result.aiInsights.searchIntent.intent}</span></div>
                                <div>Confiance: <span className="font-medium">{Math.round(result.aiInsights.searchIntent.confidence * 100)}%</span></div>
                                <div>Contenu: <span className="font-medium">{result.aiInsights.searchIntent.contentType}</span></div>
                              </div>
                            </div>
                          )}
                          {result.aiInsights.contentQuality && (
                            <div>
                              <h5 className="font-medium mb-2">Qualité du contenu</h5>
                              <div className="text-sm space-y-1">
                                <div>Score: <span className="font-medium">{result.aiInsights.contentQuality.score}/100</span></div>
                                <div>Points forts: <span className="font-medium">{result.aiInsights.contentQuality.strengths.length}</span></div>
                                <div>Améliorations: <span className="font-medium">{result.aiInsights.contentQuality.improvements.length}</span></div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Toutes les recommandations */}
                    {result.detailedRecommendations && result.detailedRecommendations.length > 0 && (
                      <div className="bg-white border border-gray-200 rounded-lg p-4">
                        <h4 className="font-bold mb-3">📋 Toutes les recommandations</h4>
                        <div className="space-y-3">
                          {result.detailedRecommendations.map((rec, recIndex) => (
                            <div key={recIndex} className={`border rounded-lg p-3 ${
                              rec.priority === 'high' ? 'border-red-200 bg-red-50' :
                              rec.priority === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                              'border-blue-200 bg-blue-50'
                            }`}>
                              <div className="flex items-start gap-3">
                                <StatusIndicator 
                                  status={rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'average' : 'good'}
                                  size="small"
                                  customLabel={rec.priority}
                                />
                                <div className="flex-1">
                                  <h5 className="font-medium mb-1">{rec.title}</h5>
                                  <p className="text-sm text-gray-700 mb-2">{rec.description}</p>
                                  <div className="text-sm">
                                    <span className="font-medium">Action:</span> {rec.action}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Pagination ou Load More si nécessaire */}
      {sortedAndFilteredResults.length < results.length && (
        <div className="text-center py-4">
          <p className="text-gray-600">
            Affichage de {sortedAndFilteredResults.length} résultat(s) sur {results.length}
          </p>
        </div>
      )}
    </div>
  );
};

export default ResultsTable;
