import React, { useState } from 'react';
import {
  Sidebar,
  StatsCard,
  DataTable,
  FilterPanel,
  EmptyState,
  CTAButton
} from './ui';
import AnalysisContent from './AnalysisContent';
import ReportsContent from './ReportsContent';
import SettingsContent from './SettingsContent';

import {
  Description as DescriptionIcon,
  PieChart as PieChartIcon,
  ThumbUp as ThumbUpIcon,
  Warning as WarningIcon,
  Person as PersonIcon
} from '@mui/icons-material';

interface DashboardProps {
  results?: any[];
  summary?: any;
  loading?: boolean;
  onAnalyze?: (data: any) => void;
  onStopAnalysis?: () => void;
  onViewResult?: (resultId: string) => void;
  onShowConfiguration?: () => void;
  onSelectRun?: (run: any) => void;
  onContinueRun?: (runId: string) => void;
  onConfigChange?: (config: any) => void;
  currentRunId?: string | null;
  progress?: number;
  progressMessage?: string;
  isAnalyzing?: boolean;
  realtimeResults?: any[];
}

const Dashboard: React.FC<DashboardProps> = ({ 
  results = [], 
  summary, 
  loading = false, 
  onAnalyze,
  onStopAnalysis,
  onViewResult,
  onShowConfiguration,
  onSelectRun,
  onContinueRun,
  onConfigChange,
  currentRunId,
  progress = 0,
  progressMessage = '',
  isAnalyzing = false,
  realtimeResults = []
}) => {
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [period, setPeriod] = useState('Derniers 30 jours');

  // Calcul des statistiques
  const stats = {
    totalPages: results.length,
    averageScore: results.length > 0 ? Math.round(results.reduce((sum, r) => sum + (r.score || 0), 0) / results.length) : 0,
    activePages: results.filter(r => (r.score || 0) >= 80).length,
    inactivePages: results.filter(r => (r.score || 0) < 80).length,
    scoreDistribution: {
      excellent: results.filter(r => (r.score || 0) >= 90).length,
      good: results.filter(r => (r.score || 0) >= 80 && (r.score || 0) < 90).length,
      average: results.filter(r => (r.score || 0) >= 60 && (r.score || 0) < 80).length,
      poor: results.filter(r => (r.score || 0) < 60).length,
    }
  };

  const handleNavigation = (view: string) => {
    setActiveView(view);
  };

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardContent stats={stats} results={results} loading={loading} period={period} onPeriodChange={setPeriod} onViewResult={onViewResult} />;
      case 'analysis':
        return <AnalysisContent 
          onAnalyze={onAnalyze || (() => {})}
          loading={loading}
        />;
      case 'reports':
        return <ReportsContent 
          onSelectRun={onSelectRun}
          onContinueRun={onContinueRun}
          onViewResult={onViewResult}
        />;
      case 'settings':
        return <SettingsContent onConfigChange={onConfigChange} />;
      default:
        return <DashboardContent stats={stats} results={results} loading={loading} period={period} onPeriodChange={setPeriod} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar 
        activeView={activeView}
        onNavigate={handleNavigation}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${
        sidebarCollapsed ? 'ml-16' : 'ml-64'
      }`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">SEO Crawler Pro</h1>
                <p className="text-sm text-gray-500">Analyse et optimisation SEO avancée</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 rounded-full">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-600">En ligne</span>
              </div>
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <PersonIcon className="text-gray-600 text-lg" />
              </div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

// Dashboard Content Component
const DashboardContent: React.FC<{ 
  stats: any; 
  results: any[]; 
  loading: boolean;
  period: string;
  onPeriodChange: (period: string) => void;
  onViewResult?: (resultId: string) => void;
}> = ({ stats, results, loading, period, onPeriodChange, onViewResult }) => {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Vue d'ensemble</h2>
          <p className="text-gray-600">Résumé de vos analyses SEO</p>
        </div>
        <FilterPanel period={period} onPeriodChange={onPeriodChange} />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Pages analysées"
          value={stats.totalPages}
          subtitle="Total"
          icon={DescriptionIcon}
          color="blue"
        />
        <StatsCard
          title="Score moyen"
          value={`${stats.averageScore}/100`}
          subtitle="Performance globale"
          icon={PieChartIcon}
          color="green"
        />
        <StatsCard
          title="Pages performantes"
          value={stats.activePages}
          subtitle="Score ≥ 80"
          icon={ThumbUpIcon}
          color="green"
          percentage={`${stats.totalPages > 0 ? Math.round((stats.activePages / stats.totalPages) * 100) : 0}%`}
        />
        <StatsCard
          title="Pages à optimiser"
          value={stats.inactivePages}
          subtitle="Score < 80"
          icon={WarningIcon}
          color="red"
          percentage={`${stats.totalPages > 0 ? Math.round((stats.inactivePages / stats.totalPages) * 100) : 0}%`}
        />
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">Répartition des scores</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-green-500 rounded"></div>
                <span className="text-sm font-bold">Excellent (90-100)</span>
              </div>
              <span className="font-bold">{stats.scoreDistribution.excellent}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-sm font-bold">Bon (80-89)</span>
              </div>
              <span className="font-bold">{stats.scoreDistribution.good}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                <span className="text-sm font-bold">Moyen (60-79)</span>
              </div>
              <span className="font-bold">{stats.scoreDistribution.average}</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-sm font-bold">Faible (0-59)</span>
              </div>
              <span className="font-bold">{stats.scoreDistribution.poor}</span>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <h3 className="text-lg font-bold mb-4">Activité récente</h3>
          <div className="space-y-4">
            {results.slice(0, 5).map((result, index) => (
              <div 
                key={index} 
                className={`flex items-center gap-3 p-2 hover:bg-gray-50 border border-gray-200 rounded-lg ${onViewResult ? 'cursor-pointer' : ''}`}
                onClick={() => onViewResult?.(result.id || result.url)}
              >
                <div className={`w-2 h-2 rounded-full ${
                  (result.score || 0) >= 90 ? 'bg-green-500' :
                  (result.score || 0) >= 80 ? 'bg-blue-500' :
                  (result.score || 0) >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold truncate">{result.title || result.url}</p>
                  <p className="text-xs text-gray-500">Score: {result.score || 0}/100</p>
                </div>
                {onViewResult && (
                  <div className="text-xs text-gray-400">
                    <i className="icofont-eye"></i>
                  </div>
                )}
              </div>
            ))}
            {results.length === 0 && (
              <EmptyState
                title="Aucune activité"
                description="Aucune analyse récente disponible"
              />
            )}
          </div>
        </div>
      </div>

      {/* Recent Results Table */}
      <div className="bg-white border border-gray-200 rounded-xl">
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Dernières analyses</h3>
            <CTAButton variant="outline" size="sm" radius="md">
              Voir tout
            </CTAButton>
          </div>
        </div>
      <DataTable 
          data={results.slice(0, 10)} 
          columns={[
            { key: 'url', label: 'URL' },
            { key: 'score', label: 'Score' },
            { key: 'title', label: 'Titre' }
          ]}
          onRowClick={onViewResult ? (row) => onViewResult(row.id || row.url) : undefined}
          emptyMessage="Aucun résultat d'analyse disponible pour le moment."
        />
      </div>
    </div>
  );
};

export default Dashboard;
