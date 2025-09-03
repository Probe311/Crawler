import React, { useState, useEffect, useCallback } from 'react';
import { CTAButton, Checkbox } from './ui';
import {
  ArrowBack as ArrowBackIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Psychology as BrainIcon,
  Google as GoogleIcon,
  Speed as SpeedIcon,
  Hub as NetworkIcon,
  Lightbulb as LighthouseIcon,
  Visibility as EyeIcon,
  Palette as PaletteIcon,
  TrendingUp as ChartIcon,
  Search as SearchIcon,
  Dashboard as DashboardIcon,
  VpnKey as KeyIcon
} from '@mui/icons-material';

interface ConfigToggle {
  id: string;
  name: string;
  description: string;
  category: 'IA' | 'Services' | 'API';
  enabled: boolean;
  apiKeyRequired?: boolean;
  icon: React.ComponentType<any>;
  status?: 'connected' | 'error' | 'disabled' | 'pending';
}

interface ConfigurationProps {
  onConfigChange?: (config: any) => void;
  onBack?: () => void;
}

const Configuration: React.FC<ConfigurationProps> = ({ onConfigChange, onBack }) => {
  const [config, setConfig] = useState<ConfigToggle[]>([
    // IA Providers
    {
      id: 'mistral',
      name: 'Mistral AI',
      description: 'Analyse sémantique avancée et optimisation de contenu en français',
      category: 'IA',
      enabled: false,
      apiKeyRequired: true,
      icon: BrainIcon,
      status: 'disabled'
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      description: 'Analyse d\'intention et qualité de contenu multilingue',
      category: 'IA',
      enabled: false,
      apiKeyRequired: true,
      icon: GoogleIcon,
      status: 'disabled'
    },
    {
      id: 'groq',
      name: 'Groq',
      description: 'Analyse technique ultra-rapide et classification structurée',
      category: 'IA',
      enabled: false,
      apiKeyRequired: true,
      icon: SpeedIcon,
      status: 'disabled'
    },
    {
      id: 'openrouter',
      name: 'OpenRouter',
      description: 'Accès à une diversité de modèles IA pour analyses comparatives',
      category: 'IA',
      enabled: false,
      apiKeyRequired: true,
      icon: NetworkIcon,
      status: 'disabled'
    },
    // Services
    {
      id: 'lighthouse',
      name: 'Lighthouse',
      description: 'Audit de performance, SEO, accessibilité et bonnes pratiques',
      category: 'Services',
      enabled: true,
      icon: LighthouseIcon,
      status: 'connected'
    },
    {
      id: 'accessibility',
      name: 'Accessibilité (axe-core)',
      description: 'Audit d\'accessibilité WCAG complet avec recommendations',
      category: 'Services',
      enabled: true,
      icon: EyeIcon,
      status: 'connected'
    },
    {
      id: 'colorcontrast',
      name: 'Contraste de Couleurs',
      description: 'Vérification automatique des ratios de contraste WCAG',
      category: 'Services',
      enabled: true,
      icon: PaletteIcon,
      status: 'connected'
    },
    {
      id: 'clarity',
      name: 'Microsoft Clarity',
      description: 'Analytics comportementales et heatmaps utilisateurs',
      category: 'Services',
      enabled: false,
      apiKeyRequired: true,
      icon: ChartIcon,
      status: 'disabled'
    },
    {
      id: 'searchconsole',
      name: 'Google Search Console',
      description: 'Données de recherche Google et Core Web Vitals réels',
      category: 'Services',
      enabled: false,
      apiKeyRequired: true,
      icon: SearchIcon,
      status: 'disabled'
    },
    // API
    {
      id: 'pagespeed',
      name: 'Google PageSpeed API',
      description: 'Core Web Vitals et métriques de performance détaillées',
      category: 'API',
      enabled: false,
      apiKeyRequired: true,
      icon: DashboardIcon,
      status: 'disabled'
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadConfiguration = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/config/services');
      if (response.ok) {
        const data = await response.json();
        updateConfigStatus(data);
      }
    } catch (err) {
      console.error('Erreur chargement configuration:', err);
      setError('Impossible de charger la configuration');
    } finally {
      setLoading(false);
    }
  }, []);

  // Charger la configuration au démarrage
  useEffect(() => {
    loadConfiguration();
  }, [loadConfiguration]);

  const updateConfigStatus = (serverConfig: any) => {
    setConfig(prevConfig => 
      prevConfig.map(item => {
        const serverItem = serverConfig.services?.find((s: any) => s.id === item.id);
        if (serverItem) {
          return {
            ...item,
            enabled: serverItem.enabled,
            status: serverItem.status
          };
        }
        return item;
      })
    );
  };

  const handleToggleChange = async (itemId: string, enabled: boolean) => {
    setError(null);
    setSuccess(null);
    
    // Mise à jour optimiste de l'UI
    setConfig(prevConfig =>
      prevConfig.map(item =>
        item.id === itemId 
          ? { ...item, enabled, status: enabled ? 'pending' : 'disabled' }
          : item
      )
    );

    try {
      const response = await fetch('/api/config/services', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          serviceId: itemId,
          enabled: enabled
        })
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la sauvegarde');
      }

      const data = await response.json();
      
      // Mise à jour avec le statut réel du serveur
      setConfig(prevConfig =>
        prevConfig.map(item =>
          item.id === itemId 
            ? { ...item, status: data.status }
            : item
        )
      );

      setSuccess(`${itemId} ${enabled ? 'activé' : 'désactivé'} avec succès`);
      
      // Notifier le changement de configuration
      if (onConfigChange) {
        onConfigChange(config);
      }

    } catch (err) {
      console.error('Erreur sauvegarde configuration:', err);
      setError('Erreur lors de la sauvegarde de la configuration');
      
      // Rollback en cas d'erreur
      setConfig(prevConfig =>
        prevConfig.map(item =>
          item.id === itemId 
            ? { ...item, enabled: !enabled, status: 'error' }
            : item
        )
      );
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return '✅';
      case 'error': return '❌';
      case 'pending': return '⏳';
      case 'disabled': default: return '⚪';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'pending': return 'text-yellow-600';
      case 'disabled': default: return 'text-gray-400';
    }
  };

  const categories = ['IA', 'Services', 'API'] as const;

  return (
    <div className="bg-white border border-gray-200 rounded-xl">
      {/* Header */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">⚙️ Configuration</h2>
            <p className="text-gray-600 mt-1">
              Gérez les IA, services et API disponibles pour vos analyses
            </p>
          </div>
          <div className="flex items-center gap-3">
            {onBack && (
              <CTAButton
                variant="outline"
                size="md"
                onClick={onBack}
                icon={<ArrowBackIcon fontSize="small" />}
              >
                Retour
              </CTAButton>
            )}
            <CTAButton
              variant="outline"
              size="md"
              onClick={loadConfiguration}
              disabled={loading}
              loading={loading}
              icon={<RefreshIcon fontSize="small" />}
            >
              Actualiser
            </CTAButton>
          </div>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-6 mt-4">
          <div className="flex items-center">
            <WarningIcon className="text-red-400 mr-3" />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border-l-4 border-green-400 p-4 mx-6 mt-4">
          <div className="flex items-center">
            <CheckCircleIcon className="text-green-400 mr-3" />
            <p className="text-green-700">{success}</p>
          </div>
        </div>
      )}

      {/* Configuration par catégories */}
      <div className="p-6 space-y-8">
        {categories.map(category => {
          const categoryItems = config.filter(item => item.category === category);
          const enabledCount = categoryItems.filter(item => item.enabled).length;
          
          return (
            <div key={category} className="space-y-4">
              {/* En-tête de catégorie */}
              <div className="flex items-center justify-between border-b border-gray-200 pb-3">
                <div>
                  <h3 className="text-lg font-bold">{category}</h3>
                  <p className="text-sm text-gray-600">
                    {enabledCount}/{categoryItems.length} activé{enabledCount > 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-sm text-gray-500">
                  {category === 'IA' && '🧠 Intelligence Artificielle'}
                  {category === 'Services' && '🔧 Services d\'Analyse'}
                  {category === 'API' && '🌐 APIs Externes'}
                </div>
              </div>

              {/* Grille des éléments */}
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {categoryItems.map(item => (
                  <div
                    key={item.id}
                    className={`border border-gray-200 rounded-lg p-4 transition-colors ${
                      item.enabled ? 'bg-blue-50 border-blue-200' : 'bg-gray-50'
                    }`}
                  >
                    {/* Header de l'élément */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <item.icon fontSize="medium" />
                        <span className="font-semibold">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-sm ${getStatusColor(item.status || 'disabled')}`}>
                          {getStatusIcon(item.status || 'disabled')}
                        </span>
                        <Checkbox
                          checked={item.enabled}
                          onChange={(checked) => handleToggleChange(item.id, checked)}
                          size="sm"
                        />
                      </div>
                    </div>

                    {/* Description */}
                    <p className="text-sm text-gray-600 mb-3">
                      {item.description}
                    </p>

                    {/* Informations additionnelles */}
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        {item.apiKeyRequired && (
                          <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-lg flex items-center gap-1">
                            <KeyIcon fontSize="small" />
                            API Key
                          </span>
                        )}
                      </div>
                      <div className={`font-medium ${getStatusColor(item.status || 'disabled')}`}>
                        {item.status === 'connected' && 'Connecté'}
                        {item.status === 'error' && 'Erreur'}
                        {item.status === 'pending' && 'En cours...'}
                        {item.status === 'disabled' && 'Désactivé'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer avec informations */}
      <div className="border-t-2 border-black bg-gray-50 p-6">
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div>
            <h4 className="font-semibold mb-2">🧠 Intelligence Artificielle</h4>
            <p className="text-gray-600">
              Les IA améliorent l'analyse sémantique et fournissent des recommandations intelligentes.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">🔧 Services d'Analyse</h4>
            <p className="text-gray-600">
              Services intégrés pour l'audit technique, performance et accessibilité.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-2">🌐 APIs Externes</h4>
            <p className="text-gray-600">
              APIs tierces pour enrichir les données avec des métriques temps réel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Configuration;
